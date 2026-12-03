# Software Requirements Specification (SRS) & Product Backlog

**System Name:** Clinic Queue & Care Status Tracker (MedQueue)  
**Version:** 2.1.0 (Revised) 
**Document type:** Student project SRS / RFC 2119 (`MUST`, `SHALL`, `MUST NOT`) / Gherkin AC  

---

## 1. System Scope & Architectural Constraints

### 1.1 System Definition
**MedQueue** เป็นระบบบริหารจัดการคิวและติดตามสถานะการรักษาสำหรับคลินิก (Single-Page Application) พัฒนาด้วย **React** โดยทำงานบนสถาปัตยกรรม Client-Side State Management ร่วมกับ `localStorage` Persistence โดยเป็นระบบสาธิตบน browser เดียว ไม่รองรับการ sync ข้ามเครื่องหรือการยืนยันตัวตนจริง

### 1.2 Architectural Constraints (ข้อบังคับเชิงสถาปัตยกรรม)
* **AC-01 (Client-Side Storage):** ระบบ **MUST** จัดเก็บและซิงโครไนซ์ State ทั้งหมดลงใน `localStorage` ภายใต้ Key `medqueue_v1_state` ทันทีที่มีการ Mutation ข้อมูล
* **AC-02 (Deterministic Routing):** ระบบ **MUST** จัดการ URL Routing ผ่าน `react-router-dom` โดยแยก Namespace ระหว่าง Public (`/`), Patient (`/book`, `/queue/:ticketId`, `/history`), และ Clinic Operations (`/clinic/*`)
* **AC-03 (Demo Role Enforcement):** Role เป็นเพียงตัวจำลองเพื่อสาธิต ไม่ใช่ authentication/security จริง ระบบ **MUST NOT** แสดง Route `/clinic/*` เมื่อ `role === 'PATIENT'`; การเข้าถึงโดยตรง **SHALL** Redirect ไป `/` และเมื่อสลับ Role เป็น `STAFF` ให้พาไป `/clinic/board`

---

## 2. Domain State Machine & Transition Matrix

### 2.1 Ticket Lifecycle States
คิวทุกใบ (`QueueTicket`) **MUST** มีสถานะใดสถานะหนึ่งจาก 8 สถานะต่อไปนี้เท่านั้น:
1. `BOOKED` — จองคิวล่วงหน้าสำเร็จ (ยังไม่แสดงตัวที่คลินิก)
2. `CHECKED_IN` — ยืนยันตัวตนที่จุดลงทะเบียนแล้ว
3. `TRIAGE` — อยู่ระหว่างการคัดกรองและวัดสัญญาณชีพ
4. `WAITING_DOCTOR` — ผ่านการคัดกรองแล้ว รอเรียกเข้าห้องตรวจ
5. `IN_CONSULTATION` — กำลังเข้ารับการตรวจจากแพทย์ภายในห้องตรวจ
6. `PHARMACY_BILLING` — ตรวจเสร็จสิ้น รอรับยาและชำระค่าบริการ
7. `COMPLETED` — ปิดเคสสมบูรณ์ (Terminal State)
8. `CANCELLED` — ยกเลิกคิว (Terminal State)

### 2.2 State Transition Matrix (ตารางกฎการเปลี่ยนสถานะ)
ระบบ **MUST** บังคับใช้การเปลี่ยนสถานะตามตารางด้านล่างนี้เท่านั้น การเปลี่ยนสถานะที่ไม่อยู่ในตาราง **MUST** ถูกปฏิเสธ:

| Current State | Allowed Next State(s) | Trigger / Actor | Side Effects (Mandatory) |
| :--- | :--- | :--- | :--- |
| *(Initial)* | `BOOKED` | Patient (`/book`) | บันทึก `statusTimestamps.BOOKED` |
| *(Initial)* | `CHECKED_IN` | Staff (`/clinic/walk-in`) | บันทึก `statusTimestamps.CHECKED_IN`, ตั้งค่า `visitType = 'WALK_IN'` |
| `BOOKED` | `CHECKED_IN` | Staff (`/clinic/walk-in`) | บันทึก `statusTimestamps.CHECKED_IN` |
| `BOOKED` | `CANCELLED` | Patient / Staff | บันทึก `statusTimestamps.CANCELLED`; slot กลับมาจองได้ตาม BR-02 |
| `CHECKED_IN` | `TRIAGE` | Staff (`/clinic/board`) | บันทึก `statusTimestamps.TRIAGE` |
| `CHECKED_IN` | `CANCELLED` | Staff เท่านั้น | บันทึก `statusTimestamps.CANCELLED` |
| `TRIAGE` | `WAITING_DOCTOR` | Staff (`/clinic/board`) | บันทึก `statusTimestamps.WAITING_DOCTOR` |
| `TRIAGE` | `CANCELLED` | Staff เท่านั้น | บันทึก `statusTimestamps.CANCELLED` |
| `WAITING_DOCTOR` | `IN_CONSULTATION` | Staff (`/clinic/board`) | บันทึก `statusTimestamps.IN_CONSULTATION`, ผูก `roomId`, เปลี่ยนสถานะห้องเป็น `BUSY` |
| `WAITING_DOCTOR` | `CANCELLED` | Staff เท่านั้น | บันทึก `statusTimestamps.CANCELLED` |
| `IN_CONSULTATION` | `PHARMACY_BILLING` | Staff / Doctor | บันทึก `statusTimestamps.PHARMACY_BILLING`, ปลดล็อกห้อง (`room.status = 'AVAILABLE'`, `currentTicketId = null`) |
| `PHARMACY_BILLING` | `COMPLETED` | Staff (`/clinic/board`) | บันทึก `statusTimestamps.COMPLETED` |

---

## 3. Business Rules (กฎทางธุรกิจที่ต้องบังคับใช้)

* **BR-01 (Ticket Number Generation):** รหัสคิว **MUST** สร้างในรูปแบบ `[DEPT_CODE]-[3_DIGIT_SEQUENCE]` (เช่น `MED-001`, `DEN-012`) โดยเลขลำดับจะนับเพิ่มทีละ 1 แยกตาม `departmentId` และ `appointmentDate`
* **BR-02 (Double-Booking Prevention):** ระบบ **MUST NOT** อนุญาตให้จองคิวออนไลน์ (`visitType = 'ONLINE'`) ใน `doctorId`, `appointmentDate`, และ `timeSlot` เดียวกัน หากมีคิวอื่นที่ `status !== 'CANCELLED'` ครอบครองอยู่แล้ว
* **BR-03 (Priority Queue Ordering):** ในสถานะ `WAITING_DOCTOR` ระบบ **MUST** จัดเรียงลำดับคิวตามกฎดังนี้:
  1. คิวที่มี `priority === 'URGENT'` **MUST** อยู่ก่อน `priority === 'NORMAL'` เสมอ
  2. หาก `priority` เท่ากัน ให้เรียงตามเวลา `statusTimestamps.WAITING_DOCTOR` จากน้อยไปมาก (First-In, First-Out)
* **BR-04 (Cancellation Policy):** ผู้ป่วยยกเลิกได้เฉพาะคิว `BOOKED`; เจ้าหน้าที่สามารถยกเลิกคิว `BOOKED`, `CHECKED_IN`, `TRIAGE`, หรือ `WAITING_DOCTOR` ได้ โดยทั้งสองฝ่าย **MUST NOT** ยกเลิกคิวตั้งแต่ `IN_CONSULTATION` เป็นต้นไป สถานะ `COMPLETED` และ `CANCELLED` เป็น terminal state
* **BR-05 (Room Assignment Constraint):** ระบบ **MUST NOT** อนุญาตให้เปลี่ยนสถานะคิวเป็น `IN_CONSULTATION` หากไม่มีห้องตรวจ `AVAILABLE` ใน `departmentId` เดียวกันและผูกกับ `doctorId` ของคิว หากเจ้าหน้าที่เลือกห้องเอง ห้องนั้นต้องผ่านเงื่อนไขเดียวกัน; ห้ามเลือกห้อง `BUSY` หรือ `BREAK`
* **BR-06 (Wait Time Calculation Formula):** ระบบ **SHALL** คำนวณเวลารอโดยประมาณ (นาที) ของคิวเป้าหมาย $T$ เมื่อ `T.status === WAITING_DOCTOR` ดังนี้:
  $$\text{WaitTime}(T) = \left\lceil \frac{Q_{\text{ahead}}(T) \times \text{AvgMinutes}(D)}{\max(1, R_{\text{active}}(D))} \right\rceil$$
  โดยที่:
  * $Q_{\text{ahead}}(T)$ = จำนวนคิวในแผนก $D$ ที่มีสถานะ `CHECKED_IN`, `TRIAGE`, หรือ `WAITING_DOCTOR` ซึ่งถูกเช็กอินก่อน `T` โดยเรียงตาม `statusTimestamps.CHECKED_IN` จากเก่าไปใหม่; เมื่อเวลาเท่ากันเรียงตาม `createdAt` และ `id` ตามลำดับ คิว `BOOKED` ไม่นับรวม
  * $\text{AvgMinutes}(D)$ = ค่าเวลาเฉลี่ยต่อเคสของแผนก $D$ (`avgMinutesPerCase > 0`)
  * $R_{\text{active}}(D)$ = จำนวนห้องตรวจในแผนก $D$ ที่มีสถานะ `AVAILABLE` หรือ `BUSY` (ไม่นับ `BREAK`); ใช้ `max(1, R_active)` ตามสูตรเพื่อป้องกันหารศูนย์


### 3.1 Demo Data, Time Slots & Persistence Clarifications
* เวลาอ้างอิงใช้เวลาท้องถิ่นของ browser; วันที่จัดเก็บเป็น `YYYY-MM-DD` และ timestamp เป็น ISO-8601
* Booking รองรับวันตั้งแต่วันนี้ถึง 30 วันข้างหน้า และ time slot คงที่ `09:00`, `10:00`, `11:00`, `13:00`, `14:00`, `15:00`; คลินิกเปิดทุกวันเพื่อให้ demo ได้ง่าย
* `WALK-IN` ไม่จอง time slot และไม่นับเป็นการจองซ้ำใน BR-02; เลขคิวของ walk-in ใช้ `appointmentDate` ของวันที่เช็กอิน
* Sequence ของ BR-01 แยกตาม `departmentId + appointmentDate` รวม ticket ที่ถูกยกเลิกแล้วด้วย เพื่อไม่ให้เลขคิวที่เคยออกแล้วถูกนำกลับมาใช้ซ้ำ; รูปแบบขั้นต่ำ 3 หลักและขยายได้ (`1000` เป็นต้น)
* เมื่ออ่าน `localStorage` ไม่ได้หรือ JSON/schema ไม่ถูกต้อง ให้แจ้งเตือนแบบไม่บล็อกและโหลด seed data ใหม่; ใช้ `schemaVersion` ภายใน state และ migrate เฉพาะเวอร์ชันที่รองรับ มิฉะนั้น reset เป็น seed data
* การเปลี่ยน state ผ่าน reducer/action เดียว แล้วบันทึก snapshot ใหม่ลง `localStorage`; หากเขียน storage ไม่สำเร็จให้คง state ใน memory พร้อมแสดงข้อความแจ้งเตือน
* Seed data ต้อง deterministic และระบุวันอ้างอิงสัมพันธ์กับวันที่เริ่มแอป เพื่อให้การสาธิตไม่กลายเป็นข้อมูลย้อนหลัง

---

## 4. Functional Requirements & Routing Specification

### 4.1 Route Specification Matrix

| Route | Access | Component | Mandatory Functional Requirements |
| :--- | :--- | :--- | :--- |
| `/` | Public | `LandingMonitorPage` | แสดงคิวที่กำลังตรวจ (`IN_CONSULTATION`) แยกตามห้อง และคิวรอเรียก (`WAITING_DOCTOR`) สูงสุด 3 อันดับแรกต่อแผนก |
| `/book` | Patient | `BookingWizardPage` | ฟอร์มจองคิว 3 ขั้นตอน บังคับใช้ `BR-01` และ `BR-02` |
| `/queue/:ticketId` | Patient | `TicketTrackerPage` | แสดง E-Ticket, Stepper 8 ขั้นตอน (รวมสถานะจองและ terminal states), ผลลัพธ์จาก `BR-06` และปุ่มยกเลิกตาม `BR-04` |
| `/history` | Patient | `VisitHistoryPage` | แสดงรายการคิวทั้งหมด รองรับ Search (`ticketNumber`, `patientName`) และ Filter (`status`) |
| `/clinic/board` | Staff | `QueueBoardPage` | บอร์ดจัดการคิวตาม Transition Matrix, สลับ `URGENT` (`BR-03`) และ Filter หลายเงื่อนไข |
| `/clinic/walk-in` | Staff | `WalkInCheckInPage` | เช็กอินคิว `BOOKED` และสร้างคิว `WALK_IN` (`BR-01`) |
| `/clinic/rooms` | Staff | `RoomManagementPage` | จัดการสถานะห้อง (`AVAILABLE`, `BUSY`, `BREAK`) และแก้ไขค่า `avgMinutesPerCase` |
| `/clinic/analytics` | Staff | `DailyAnalyticsPage` | คำนวณ KPI ประจำวันและเวลารอเฉลี่ยจริงจาก `statusTimestamps` |
| `*` | Public | `NotFoundPage` | แสดง HTTP 404 UI พร้อมลิงก์กลับ `/` |

### 4.2 Input Validation Rules (กฎการตรวจสอบข้อมูลนำเข้า)

| Field | Rule | Error Message Standard |
| :--- | :--- | :--- |
| `patientName` | `required`, `trim().length >= 2`, `maxLength <= 100` | `"กรุณาระบุชื่อ-นามสกุล อย่างน้อย 2 ตัวอักษร"` |
| `phone` | `required`, Regex: `/^0[0-9]{8,9}$/` | `"กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง (9-10 หลัก ขึ้นต้นด้วย 0)"` |
| `symptoms` | `required`, `trim().length >= 5`, `maxLength <= 500` | `"กรุณาระบุอาการเบื้องต้นอย่างน้อย 5 ตัวอักษร"` |
| `appointmentDate` | `required`, `date >= today (YYYY-MM-DD)` | `"ไม่สามารถเลือกวันที่ย้อนหลังได้"` |
| `avgMinutesPerCase` | `required`, `integer`, `min: 1`, `max: 180` | `"เวลาเฉลี่ยต่อเคสต้องอยู่ระหว่าง 1 - 180 นาที"` |

---

## 5. Data Models (TypeScript Interfaces)

```typescript
export type UserRole = 'PATIENT' | 'STAFF';

export type QueueStatus =
  | 'BOOKED'
  | 'CHECKED_IN'
  | 'TRIAGE'
  | 'WAITING_DOCTOR'
  | 'IN_CONSULTATION'
  | 'PHARMACY_BILLING'
  | 'COMPLETED'
  | 'CANCELLED';

export type VisitType = 'ONLINE' | 'WALK_IN';
export type PriorityLevel = 'NORMAL' | 'URGENT';
export type RoomStatus = 'AVAILABLE' | 'BUSY' | 'BREAK';

export interface Department {
  id: string;
  code: string;               // 3 uppercase letters e.g., "MED", "DEN", "PHY"
  name: string;
  avgMinutesPerCase: number;  // Integer (1..180)
}

export interface Doctor {
  id: string;
  name: string;
  departmentId: string;
  specialty: string;
}

export interface ClinicRoom {
  id: string;
  roomNumber: string;
  departmentId: string;
  doctorId: string;
  status: RoomStatus;
  currentTicketId: string | null;
}

export interface QueueTicket {
  id: string;
  ticketNumber: string;       // Format: ^[A-Z]{3}-\d{3}$
  patientName: string;
  phone: string;
  symptoms: string;
  departmentId: string;
  doctorId: string;
  appointmentDate: string;    // Format: YYYY-MM-DD
  timeSlot: string;           // Format: HH:mm or "WALK-IN"
  visitType: VisitType;
  priority: PriorityLevel;
  status: QueueStatus;
  roomId: string | null;
  createdAt: string;          // ISO-8601
  updatedAt: string;          // ISO-8601
  statusTimestamps: Partial<Record<QueueStatus, string>>;
}
```

---

## 6. Product Backlog (INVEST & Gherkin Acceptance Criteria)

### Epic 1: Foundation, State Engine & Access Control

#### **US-101: Role-Based Routing & Access Guard**
* **Priority:** `P0` | **Estimate:** `3 SP`
* **User Story:** As a User, I want to switch between `PATIENT` and `STAFF` roles so that I can access authorized views and test end-to-end workflows.
* **Acceptance Criteria:**
  * **Given** ผู้ใช้เปิดแอปพลิเคชันครั้งแรก **When** โหลดหน้า `/` **Then** ค่าเริ่มต้นของ `role` ต้องเป็น `PATIENT` และแสดงเมนูเฉพาะฝั่งผู้ป่วย
  * **Given** `role` ปัจจุบันคือ `PATIENT` **When** ผู้ใช้พิมพ์ URL `/clinic/board` โดยตรง **Then** ระบบต้อง Redirect กลับไปที่ `/` ทันทีโดยไม่แสดงหน้า Board
  * **Given** ผู้ใช้กดปุ่ม `Switch to Staff` บน Navbar **When** State อัปเดต **Then** เมนูต้องเปลี่ยนเป็นเมนูฝั่งคลินิก (`/clinic/board`, `/clinic/walk-in`, `/clinic/rooms`, `/clinic/analytics`)

#### **US-102: Centralized State Store & Persistence Engine**
* **Priority:** `P0` | **Estimate:** `5 SP`
* **User Story:** As a System, I want all domain entities persisted in `localStorage` with deterministic state mutations so that data remains consistent across page reloads.
* **Acceptance Criteria:**
  * **Given** `localStorage` ไม่มี Key `medqueue_v1_state` **When** แอปเริ่มทำงาน **Then** ระบบต้องโหลด Seed Data ตั้งต้น (3 แผนก, 6 แพทย์, 4 ห้องตรวจ, 10 คิว) และบันทึกลง `localStorage`
  * **Given** มีการเปลี่ยนสถานะคิวหรือสร้างคิวใหม่ **When** Mutation เสร็จสิ้น **Then** ข้อมูลใน `localStorage` ต้องอัปเดตตรงกับ State ปัจจุบันภายใน 1 Render Cycle
  * **Given** ผู้ใช้กดปุ่ม `Reset Demo Data` **When** ยืนยันการรีเซ็ต **Then** State ทั้งหมดต้องกลับสู่ค่า Seed Data ตั้งต้นทันที

#### **US-103: Public Live Queue Display (`/`)**
* **Priority:** `P1` | **Estimate:** `3 SP`
* **User Story:** As a Clinic Visitor, I want to view live calling queues within the same browser per room and upcoming queues per department on the main screen.
* **Acceptance Criteria:**
  * **Given** มีห้องตรวจที่มีสถานะ `BUSY` และมี `currentTicketId` **When** เปิดหน้า `/` **Then** การ์ดห้องตรวจนั้นต้องแสดง `ticketNumber` และ `patientName` ที่กำลังตรวจอยู่
  * **Given** มีคิวในสถานะ `WAITING_DOCTOR` มากกว่า 3 คิวในแผนกเดียว **When** แสดงผลบนหน้า `/` **Then** ต้องแสดงเฉพาะ 3 คิวแรกที่เรียงลำดับตาม `BR-03`

---

### Epic 2: Patient Self-Service Portal

#### **US-201: 3-Step Appointment Booking Wizard (`/book`)**
* **Priority:** `P0` | **Estimate:** `5 SP`
* **User Story:** As a Patient, I want to book an appointment by selecting department, doctor, available time slot, and entering my symptoms.
* **Acceptance Criteria:**
  * **Given** ผู้ใช้เลือกแผนก `A` ใน Step 1 **When** แสดงรายชื่อแพทย์ **Then** ต้องแสดงเฉพาะแพทย์ที่สังกัดแผนก `A` เท่านั้น
  * **Given** แพทย์ `X` ในวันที่ `D` มีการจองเวลา `10:00` แล้ว (`status !== 'CANCELLED'`) **When** ผู้ใช้เลือกวันที่ `D` ใน Step 2 **Then** ช่วงเวลา `10:00` ต้องถูก Disable และแสดงป้าย `เต็ม` (`BR-02`)
  * **Given** ผู้ใช้กรอกข้อมูลไม่ผ่านเกณฑ์ Validation ใน Section 4.2 **When** กดปุ่มยืนยันการจอง **Then** ระบบต้องไม่สร้างคิวและแสดง Error Message ที่ช่องข้อมูลนั้น
  * **Given** ข้อมูลถูกต้องครบถ้วน **When** กดปุ่มยืนยัน **Then** ระบบสร้างคิวตาม `BR-01` และ Redirect ไปยัง `/queue/:ticketId`

#### **US-202: Live E-Ticket & Wait Time Tracker (`/queue/:ticketId`)**
* **Priority:** `P0` | **Estimate:** `5 SP`
* **User Story:** As a Patient, I want to track my current queue status, queues ahead of me, and estimated wait time in as staff update the shared state in the same browser.
* **Acceptance Criteria:**
  * **Given** คิวมีสถานะ `WAITING_DOCTOR` **When** เปิดหน้า `/queue/:ticketId` **Then** ระบบต้องแสดงจำนวนคิวก่อนหน้า ($Q_{\text{ahead}}$) และเวลารอโดยประมาณที่คำนวณตามสูตร `BR-06` อย่างถูกต้อง
  * **Given** เจ้าหน้าที่เปลี่ยนสถานะคิวเป็น `IN_CONSULTATION` **When** ผู้ป่วยเปิดดูหน้า `/queue/:ticketId` **Then** Stepper ต้องไฮไลต์ขั้น `กำลังพบแพทย์` และแสดงหมายเลขห้องตรวจที่ผูกกับคิวนั้น
  * **Given** URL ระบุ `ticketId` ที่ไม่มีอยู่จริง **When** โหลดหน้า **Then** ต้องแสดงข้อความ `"ไม่พบข้อมูลหมายเลขคิวนี้ในระบบ"` พร้อมปุ่มกลับหน้าหลัก

#### **US-203: Ticket Cancellation & Visit History (`/history`)**
* **Priority:** `P1` | **Estimate:** `3 SP`
* **User Story:** As a Patient, I want to cancel an appointment I booked and search my visit records; staff can cancel checked-in queues before consultation.
* **Acceptance Criteria:**
  * **Given** คิวมีสถานะ `BOOKED` **When** ผู้ป่วยกดยกเลิกและยืนยัน **Then** สถานะเปลี่ยนเป็น `CANCELLED` และบันทึก timestamp; คิวสถานะ `CHECKED_IN`, `TRIAGE`, หรือ `WAITING_DOCTOR` ยกเลิกได้โดย Staff เท่านั้น (`BR-04`)
  * **Given** คิวไม่ใช่ `BOOKED` **When** ผู้ป่วยเปิดหน้า `/queue/:ticketId` **Then** ปุ่มยกเลิกต้องไม่แสดง; Staff ยกเลิกได้ถึง `WAITING_DOCTOR` และทำไม่ได้ตั้งแต่ `IN_CONSULTATION` เป็นต้นไป (`BR-04`)
  * **Given** ผู้ใช้พิมพ์คำค้นหาในหน้า `/history` **When** กรอกรหัสคิวหรือชื่อ **Then** ตารางต้องกรองแสดงเฉพาะรายการที่ตรงกับคำค้นหาทันที

---

### Epic 3: Clinic Operations & Queue Control

#### **US-301: Clinic Queue Management Board (`/clinic/board`)**
* **Priority:** `P0` | **Estimate:** `8 SP`
* **User Story:** As a Clinic Staff, I want to view all daily queues by stage and advance their status in one click according to the workflow rules.
* **Acceptance Criteria:**
  * **Given** คิวอยู่ในสถานะ `CHECKED_IN` **When** เจ้าหน้าที่กดปุ่ม `ส่งซักประวัติ` **Then** สถานะต้องเปลี่ยนเป็น `TRIAGE` และบันทึก Timestamp ปัจจุบันตาม Transition Matrix
  * **Given** คิวอยู่ในสถานะ `WAITING_DOCTOR` และมีห้องตรวจว่างในแผนกนั้น **When** เจ้าหน้าที่กดปุ่ม `เรียกเข้าห้องตรวจ` **Then** คิวต้องเปลี่ยนเป็น `IN_CONSULTATION` และห้องตรวจที่ว่างต้องเปลี่ยนเป็น `BUSY` โดยอัตโนมัติ (`BR-05`)
  * **Given** คิวอยู่ในสถานะ `WAITING_DOCTOR` แต่ไม่มีห้องตรวจว่างในแผนกนั้น (`AVAILABLE === 0`) **When** เจ้าหน้าที่กด `เรียกเข้าห้องตรวจ` **Then** ระบบต้องแสดง Alert แจ้งเตือนว่าไม่มีห้องตรวจว่างและไม่อนุญาตให้เปลี่ยนสถานะ (`BR-05`)

#### **US-302: Priority Escalation & Multi-Criteria Filtering**
* **Priority:** `P1` | **Estimate:** `3 SP`
* **User Story:** As a Triage Nurse, I want to flag urgent cases so they jump to the front of the doctor's waiting queue, and filter the board by department or doctor.
* **Acceptance Criteria:**
  * **Given** คิว `A` (`NORMAL`) รออยู่ใน `WAITING_DOCTOR` ก่อนคิว `B` **When** เจ้าหน้าที่กดตั้งค่าคิว `B` เป็น `URGENT` **Then** คิว `B` ต้องถูกย้ายขึ้นแสดงก่อนคิว `A` ทันที (`BR-03`)
  * **Given** เจ้าหน้าที่เลือก Filter แผนก `ทันตกรรม` บนหน้า `/clinic/board` **When** แสดงผล **Then** ทุกคอลัมน์ต้องแสดงเฉพาะคิวของแผนกทันตกรรมเท่านั้น

#### **US-303: Walk-in Registration & Online Check-in (`/clinic/walk-in`)**
* **Priority:** `P1` | **Estimate:** `3 SP`
* **User Story:** As a Front-Desk Staff, I want to check in patients who booked online and register walk-in patients directly into the active queue.
* **Acceptance Criteria:**
  * **Given** คิวมีสถานะ `BOOKED` **When** เจ้าหน้าที่ค้นหาเจอในหน้า `/clinic/walk-in` และกด `Check-in` **Then** สถานะคิวต้องเปลี่ยนเป็น `CHECKED_IN` ทันที
  * **Given** เจ้าหน้าที่กรอกฟอร์ม Walk-in ครบถ้วน **When** กดออกบัตรคิว **Then** ระบบสร้างคิวใหม่โดยตั้งค่า `visitType = 'WALK_IN'`, `timeSlot = 'WALK-IN'`, และ `status = 'CHECKED_IN'` ทันที

---

### Epic 4: Room Control & Daily Analytics

#### **US-401: Examination Room & SLA Configuration (`/clinic/rooms`)**
* **Priority:** `P1` | **Estimate:** `5 SP`
* **User Story:** As a Clinic Staff, I want to toggle room availability (`AVAILABLE` / `BREAK`) and adjust average consultation minutes per department.
* **Acceptance Criteria:**
  * **Given** ห้องตรวจมีสถานะ `AVAILABLE` (ไม่มีคิวกำลังตรวจ) **When** เจ้าหน้าที่กดเปลี่ยนเป็น `BREAK` **Then** ห้องตรวจนั้นต้องไม่ถูกนับใน $R_{\text{active}}(D)$ ของสูตรคำนวณเวลารอ (`BR-06`)
  * **Given** ห้องตรวจมีสถานะ `BUSY` (กำลังตรวจผู้ป่วย) **When** เจ้าหน้าที่พยายามกดเปลี่ยนเป็น `BREAK` **Then** ระบบต้องไม่อนุญาตจนกว่าจะส่งผู้ป่วยออกจากห้องตรวจก่อน
  * **Given** เจ้าหน้าที่เปลี่ยนค่า `avgMinutesPerCase` ของแผนกจาก `10` เป็น `15` **When** บันทึกค่า **Then** การคำนวณเวลารอในหน้า `/queue/:ticketId` ของแผนกนั้นต้องใช้ค่า `15` ทันที

#### **US-402: Daily Operational Analytics (`/clinic/analytics`)**
* **Priority:** `P2` | **Estimate:** `5 SP`
* **User Story:** As a Clinic Manager, I want to view daily KPIs including total visits, completed cases, and actual average waiting time.
* **Acceptance Criteria:**
  * **Given** มีคิวที่ผ่านขั้นตอน `CHECKED_IN` และ `IN_CONSULTATION` แล้ว **When** เปิดหน้า `/clinic/analytics` **Then** ระบบต้องคำนวณ **เวลารอเฉลี่ยจริง (นาที)** จากค่าเฉลี่ยของผลต่าง `(statusTimestamps.IN_CONSULTATION - statusTimestamps.CHECKED_IN)` ได้อย่างถูกต้อง
  * **Given** ยังไม่มีเคสที่เข้าพบแพทย์เลยในวันนั้น **When** เปิดหน้า `/clinic/analytics` **Then** ค่าเวลารอเฉลี่ยจริงต้องแสดงเป็น `0 นาที` (ไม่เกิด `NaN` หรือ Error หารด้วยศูนย์)

---

## 7. Recommended React Architecture & Folder Structure

```text
src/
├── components/
│   ├── common/          # Button, Badge, Modal, Toast, EmptyState
│   ├── layout/          # Navbar, RoleSwitcher, ProtectedRoute
│   ├── booking/         # StepDepartment, StepTimeSlot, StepPatientForm
│   ├── queue/           # QueueCard, StatusStepper, TicketReceipt
│   └── clinic/          # BoardColumn, RoomCard, WalkInForm
├── context/
│   └── ClinicContext.tsx # State Reducer, Business Rule Enforcers, LocalStorage Sync
├── pages/
│   ├── public/          # LandingMonitorPage.tsx, NotFoundPage.tsx
│   ├── patient/         # BookingWizardPage.tsx, TicketTrackerPage.tsx, VisitHistoryPage.tsx
│   └── clinic/          # QueueBoardPage.tsx, WalkInCheckInPage.tsx, RoomManagementPage.tsx, DailyAnalyticsPage.tsx
├── types/
│   └── clinic.ts        # Strict TypeScript Domain Types
├── utils/
│   ├── queueEngine.ts   # Pure Functions: Transition Validator, WaitTime Calculator, Priority Sorter
│   ├── validators.ts    # Input Validation Functions (Section 4.2)
│   └── seedData.ts      # Initial Deterministic Demo Data
├── App.tsx              # Route Definitions & Role Guard
└── main.tsx
```

## 8. MVP Scope & Definition of Done

### 8.1 Must-have (P0)
1. React SPA, route handling, demo role switcher and route guard.
2. Deterministic seed data, centralized state mutations and localStorage persistence/reset.
3. Booking with validation, slot availability, ticket numbering and cancellation policy.
4. Ticket tracker with status, queue position and estimated wait time.
5. Clinic board covering the permitted status transitions and room assignment.
6. Public monitor showing active consultations and the next three waiting tickets per department.

### 8.2 Should-have (P1)
Walk-in registration, room controls, priority escalation, visit history, and board filters.

### 8.3 Could-have (P2)
Daily analytics and actual average wait calculation.

งานถือว่า MVP เสร็จเมื่อผู้ใช้สาธิต flow ตั้งแต่จอง → เช็กอิน → คัดกรอง → รอแพทย์ → ตรวจ → รับยา/ชำระ → เสร็จได้ รวมทั้งทดสอบการยกเลิกและการไม่มีห้องว่าง โดยข้อมูลยังอยู่หลัง reload หน้าใน browser เดิม
