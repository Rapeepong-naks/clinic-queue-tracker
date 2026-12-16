# Software Requirements Specification (SRS) & Product Backlog

**System Name:** Clinic Queue & Care Status Tracker (MedQueue)  
**Version:** 3.0.0 (4-day student MVP)
**Document type:** Student project SRS / RFC 2119 (`MUST`, `SHALL`, `MUST NOT`) / Gherkin AC  

---

## Quick Start

ต้องติดตั้ง Node.js `20.19+` หรือ `22.12+` พร้อม npm ก่อน จากโฟลเดอร์โปรเจกต์ให้รัน:

```bash
npm install
npm run dev:all
```

คำสั่ง `dev:all` เปิดทั้งเว็บและ `json-server` พร้อมกัน เปิดเว็บที่ `http://localhost:5173` และดูข้อมูลคิวผ่าน `http://localhost:3001/queues` หรืออ่านรายการเดียว เช่น `http://localhost:3001/queues/1` กด `Ctrl+C` ใน terminal เพื่อหยุดทั้งสอง server

---

## 1. System Scope & Architectural Constraints

### 1.1 System Definition
**MedQueue** เป็นเว็บแอปสำหรับจัดการการจองและติดตามสถานะคิวของคลินิก ผู้ป่วยสามารถจองคิว ตรวจสอบสถานะ และยกเลิกคิวตามเงื่อนไข ส่วนเจ้าหน้าที่สามารถดูคิวและอัปเดตสถานะการให้บริการได้ ระบบนี้เป็นแอปสาธิตฝั่ง client โดยใช้ `json-server` เป็น REST API สำหรับจัดเก็บข้อมูล ไม่มีการยืนยันตัวตนจริงหรือการรับประกันความปลอดภัยของข้อมูลทางการแพทย์

### 1.2 Architectural Constraints (ข้อบังคับเชิงสถาปัตยกรรม)
* **AC-01 (Persistence):** MVP ใช้ `json-server` เป็นแหล่งข้อมูลหลักและ REST API สำหรับรายการคิว; ไม่เก็บข้อมูลคิวซ้ำใน `localStorage` ส่วน UI state ชั่วคราวเก็บใน Context/Reducer ได้
* **AC-02 (Routing):** ใช้ React Router Data Mode กับ routes `/`, `/book`, `/queue/:ticketId`, และ `/clinic/board` โดย loader/action เป็นจุดอ่านและเปลี่ยนข้อมูลผ่าน API
* **AC-03 (Demo Role):** มีตัวสลับ Patient/Staff เพื่อสาธิตเท่านั้น ไม่ใช่ระบบยืนยันตัวตนจริง; จำกัดหน้า clinic ตาม role ที่เลือก
* **AC-04 (Scope):** MVP ใช้แผนกเดียวและห้องตรวจจำลอง 1 ห้อง เพื่อลดงาน domain logic และให้ flow หลักเสร็จในเวลาที่กำหนด

---

## 2. MVP Queue Lifecycle

เพื่อให้ทำเสร็จในเวลาที่มี MVP ใช้สถานะ 5 ขั้น: `BOOKED` → `CHECKED_IN` → `WAITING_DOCTOR` → `IN_CONSULTATION` → `COMPLETED`; `CANCELLED` เป็นสถานะ terminal สำหรับคิวที่ถูกยกเลิก กติกาการยกเลิกคือ:

| ผู้กระทำ | ยกเลิกได้เมื่อสถานะเป็น | วิธีบันทึก |
| :--- | :--- | :--- |
| Patient | `BOOKED` เท่านั้น | เปลี่ยน `status` เป็น `CANCELLED` และอัปเดต `updatedAt` |
| Staff | `BOOKED`, `CHECKED_IN`, `WAITING_DOCTOR` | เปลี่ยน `status` เป็น `CANCELLED` และอัปเดต `updatedAt` |

ตั้งแต่ `IN_CONSULTATION` เป็นต้นไป ผู้ป่วยและเจ้าหน้าที่ห้ามยกเลิก คิว `COMPLETED` และ `CANCELLED` เปลี่ยนสถานะต่อไม่ได้ การยกเลิกต้องเก็บ record ไว้เพื่อรักษาประวัติ และทำให้ slot กลับมาจองได้

การลบโปรไฟล์ผู้ป่วยทำได้เมื่อผู้ป่วยไม่มีคิวที่กำลังดำเนินการ (`BOOKED`, `CHECKED_IN`, `WAITING_DOCTOR`, `IN_CONSULTATION`) หากเหลือเฉพาะคิว `COMPLETED` หรือ `CANCELLED` ให้ลบคิว terminal เหล่านั้นพร้อมโปรไฟล์ผู้ป่วยได้ ถือเป็นการลบข้อมูลผู้ป่วยโดยเจ้าหน้าที่โดยชัดแจ้ง; การยกเลิกคิวตาม flow ปกติยังต้องเก็บ record ไว้เป็นประวัติ

ข้อมูลขั้นต่ำของคิว: `id`, `ticketNumber`, `patientName`, `department`, `appointmentDate`, `timeSlot`, `status`, `createdAt`, `updatedAt` MVP ใช้แผนกเดียวและ slot ตัวอย่างคงที่; ห้ามมีคิวที่ยังไม่ถูกยกเลิกจอง `appointmentDate` และ `timeSlot` ซ้ำกัน

รายละเอียด state machine 8 สถานะ, triage, priority และการจัดการห้องในส่วนถัดไปเป็นแนวทางต่อยอด ไม่ใช่เงื่อนไขผ่าน MVP

## 3. Future Domain State Machine & Transition Matrix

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

## 4. Future Business Rules (กฎทางธุรกิจสำหรับการต่อยอด)

* **BR-01 (Ticket Number Generation):** รหัสคิว **MUST** สร้างในรูปแบบ `[DEPT_CODE]-[3_DIGIT_SEQUENCE]` (เช่น `MED-001`, `DEN-012`) โดยเลขลำดับจะนับเพิ่มทีละ 1 แยกตาม `departmentId` และ `appointmentDate`
* **BR-02 (Double-Booking Prevention):** ระบบ **MUST NOT** อนุญาตให้จองคิวออนไลน์ (`visitType = 'ONLINE'`) ใน `doctorId`, `appointmentDate`, และ `timeSlot` เดียวกัน หากมีคิวอื่นที่ `status !== 'CANCELLED'` ครอบครองอยู่แล้ว
* **BR-03 (Priority Queue Ordering):** ในสถานะ `WAITING_DOCTOR` ระบบ **MUST** จัดเรียงลำดับคิวตามกฎดังนี้:
  1. คิวที่มี `priority === 'URGENT'` **MUST** อยู่ก่อน `priority === 'NORMAL'` เสมอ
  2. หาก `priority` เท่ากัน ให้เรียงตามเวลา `statusTimestamps.WAITING_DOCTOR` จากน้อยไปมาก (First-In, First-Out)
* **BR-04 (Cancellation Policy):** ผู้ป่วยยกเลิกได้เฉพาะคิว `BOOKED`; เจ้าหน้าที่สามารถยกเลิกคิว `BOOKED`, `CHECKED_IN`, `TRIAGE`, หรือ `WAITING_DOCTOR` ได้ โดยทั้งสองฝ่าย **MUST NOT** ยกเลิกคิวตั้งแต่ `IN_CONSULTATION` เป็นต้นไป สถานะ `COMPLETED` และ `CANCELLED` เป็น terminal state
* **BR-05 (Room Assignment Constraint):** ระบบ **MUST NOT** อนุญาตให้เปลี่ยนสถานะคิวเป็น `IN_CONSULTATION` หากไม่มีห้องตรวจ `AVAILABLE` ใน `departmentId` เดียวกันและผูกกับ `doctorId` ของคิว หากเจ้าหน้าที่เลือกห้องเอง ห้องนั้นต้องผ่านเงื่อนไขเดียวกัน; ห้ามเลือกห้อง `BUSY` หรือ `BREAK`



### 4.1 Future Demo Data & Persistence Notes
* เวลาอ้างอิงใช้เวลาท้องถิ่นของ browser; วันที่จัดเก็บเป็น `YYYY-MM-DD` และ timestamp เป็น ISO-8601
* Booking รองรับวันตั้งแต่วันนี้ถึง 30 วันข้างหน้า และ time slot คงที่ `09:00`, `10:00`, `11:00`, `13:00`, `14:00`, `15:00`; คลินิกเปิดทุกวันเพื่อให้ demo ได้ง่าย
* `WALK-IN` ไม่จอง time slot และไม่นับเป็นการจองซ้ำใน BR-02; เลขคิวของ walk-in ใช้ `appointmentDate` ของวันที่เช็กอิน
* Sequence ของ BR-01 แยกตาม `departmentId + appointmentDate` รวม ticket ที่ถูกยกเลิกแล้วด้วย เพื่อไม่ให้เลขคิวที่เคยออกแล้วถูกนำกลับมาใช้ซ้ำ; รูปแบบขั้นต่ำ 3 หลักและขยายได้ (`1000` เป็นต้น)
* เมื่ออ่าน `localStorage` ไม่ได้หรือ JSON/schema ไม่ถูกต้อง ให้แจ้งเตือนแบบไม่บล็อกและโหลด seed data ใหม่; ใช้ `schemaVersion` ภายใน state และ migrate เฉพาะเวอร์ชันที่รองรับ มิฉะนั้น reset เป็น seed data
* การเปลี่ยน state ผ่าน reducer/action เดียว แล้วบันทึก snapshot ใหม่ลง `localStorage`; หากเขียน storage ไม่สำเร็จให้คง state ใน memory พร้อมแสดงข้อความแจ้งเตือน
* Seed data ต้อง deterministic และระบุวันอ้างอิงสัมพันธ์กับวันที่เริ่มแอป เพื่อให้การสาธิตไม่กลายเป็นข้อมูลย้อนหลัง

---

## 5. Functional Requirements & Routing Specification (Backlog Reference)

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

## 6. MVP Queue Schema and API Contract

ข้อมูลคิวของ MVP เก็บใน collection `queues` ของ `db.json` และอ่าน/แก้ไขผ่าน `json-server` เท่านั้น รูปแบบข้อมูลใน seed และ TypeScript ต้องตรงกัน:

| Field | Type | Contract |
| :--- | :--- | :--- |
| `id` | `string` | รหัสภายในที่ API ใช้ค้นหา เช่น `1`; เรียกผ่าน `/queues/:id` |
| `ticketNumber` | `string` | เลขคิวที่แสดงแก่ผู้ใช้ รูปแบบ `^[A-Z]{3}-\d{3}$` เช่น `MED-001` |
| `patientName` | `string` | ชื่อผู้ป่วย |
| `department` | `string` | ชื่อแผนก; MVP ใช้แผนกเดียว |
| `appointmentDate` | `string` | วันที่นัด รูปแบบ `YYYY-MM-DD` |
| `timeSlot` | `string` | เวลานัด รูปแบบ `HH:mm` |
| `status` | `QueueStatus` | หนึ่งในสถานะ MVP ด้านล่าง |
| `createdAt` | `string` | เวลา ISO-8601 ที่สร้างรายการ |
| `updatedAt` | `string` | เวลา ISO-8601 ที่แก้รายการล่าสุด |

สถานะที่รองรับใน MVP คือ `BOOKED`, `CHECKED_IN`, `WAITING_DOCTOR`, `IN_CONSULTATION`, `COMPLETED` และ `CANCELLED` โดย `CANCELLED` ใช้ยกเลิกก่อนเริ่มตรวจ ส่วน `TRIAGE`, `PHARMACY_BILLING`, priority, doctor และ room เป็นขอบเขตต่อยอด ไม่รวมใน schema ของ PB-02

| Method | Endpoint | ใช้ทำอะไร |
| :--- | :--- | :--- |
| `GET` | `/queues` | อ่านคิวทั้งหมด |
| `GET` | `/queues/:id` | อ่านคิวหนึ่งรายการด้วย `id` |
| `POST` | `/queues` | สร้างคิว โดยส่งข้อมูลตาม `QueueTicket` |
| `PATCH` | `/queues/:id` | แก้เฉพาะฟิลด์ที่เปลี่ยน เช่น `status` และ `updatedAt` |
| `DELETE` | `/queues/:id` | ลบ record สำหรับจัดการข้อมูลทดสอบเท่านั้น |

`ticketNumber` เป็นเลขคิวที่แสดงแก่ผู้ป่วย ไม่ใช่ `id` ภายในที่ใช้กับ `/queues/:id`. ในการใช้งานคลินิกห้ามใช้ `DELETE` เพื่อยกเลิกคิว ให้ใช้ `PATCH` เปลี่ยนเป็น `CANCELLED` ตามกติกาข้างต้นเพื่อเก็บประวัติ การตรวจ slot ซ้ำและการสร้าง ticket number จะทำใน PB-05/PB-06 ตาม backlog

## 7. Data Models (TypeScript Interfaces)

```typescript
export type QueueStatus =
  | 'BOOKED'
  | 'CHECKED_IN'
  | 'WAITING_DOCTOR'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'CANCELLED';

export interface QueueTicket {
  id: string;
  ticketNumber: string;       // Format: ^[A-Z]{3}-\d{3}$
  patientName: string;
  department: string;
  appointmentDate: string;    // Format: YYYY-MM-DD
  timeSlot: string;           // Format: HH:mm
  status: QueueStatus;
  createdAt: string;          // ISO-8601
  updatedAt: string;          // ISO-8601
}
```

---

## 8. Legacy Backlog Reference (Future Scope)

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

## 9. Implementation Backlog

สถานะเริ่มต้นของทุกงานคือ `Todo`; อัปเดตเป็น `In Progress`, `Review`, `Done` หรือ `Blocked` ได้ Estimate เป็น story points สำหรับเทียบขนาดงาน ไม่ใช่จำนวนชั่วโมง

| ID | Epic | งาน | Priority | Estimate | Depends on | รายละเอียดย่อย | Acceptance criteria |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| PB-01 | Foundation | ตั้งค่าแอปและคำสั่งเริ่มระบบ | P0 | 2 SP | — | สร้าง React app; ติดตั้ง Tailwind, React Router, json-server; เพิ่ม `db.json` และ scripts สำหรับ frontend/API | ทั้งสอง server เริ่มด้วยคำสั่งใน README; `/` render ได้; API คืน seed queues; ตั้งเครื่องตาม README ได้ |
| PB-02 | Foundation | กำหนด schema และ API contract | P0 | 2 SP | PB-01 | ตกลง fields/status/endpoint/ticket format; เพิ่ม types และ seed records | Queue มี `id`, `ticketNumber`, `patientName`, `department`, `appointmentDate`, `timeSlot`, `status`, `createdAt`, `updatedAt`; seed และ app ใช้ schema เดียวกัน |
| PB-03 | App shell | ทำ layout, navigation และ routes | P0 | 3 SP | PB-01 | ทำ responsive shell; routes `/`, `/book`, `/queue/:ticketId`, `/clinic/board`, not-found; ตั้ง Router Data Mode | ทุก route เปิดได้; unknown URL แสดง not-found; deep link refresh ได้; navigation ไปหน้าหลักได้ |
| PB-04 | App shell | Demo role ด้วย Context และ Reducer | P0 | 3 SP | PB-03 | สร้าง provider/reducer/actions; role switcher Patient/Staff; จำกัดหน้า clinic | ค่าเริ่มต้น Patient; สลับ role แล้วเมนู/สิทธิ์เปลี่ยน; Patient เข้า clinic ไม่ได้; role ระบุว่าเป็น demo; ไม่เก็บ queue ซ้ำใน Context |
| PB-05 | Booking | โหลดและแสดง slot ว่าง | P0 | 3 SP | PB-02, PB-03 | ใช้ route `loader` โหลดคิว; กำหนดแผนกและ slot; คำนวณ slot จาก booking ที่ไม่ cancelled | slot ซ้ำเลือกไม่ได้; slot ของ cancelled กลับมาเลือกได้; มี loading, empty และ API error states |
| PB-06 | Booking | สร้างการจองพร้อม validation | P0 | 5 SP | PB-05 | ฟอร์มชื่อ/วันที่/slot; validate; route `action` สร้างข้อมูล; สร้าง ticket number; redirect | ข้อมูลผิดมี inline error; slot ไม่ว่างถูกปฏิเสธ; API error แสดงและคงค่าฟอร์ม; กัน double submit; สำเร็จแล้วบันทึกและเปิด ticket |
| PB-07 | Patient ticket | แสดง ticket และสถานะ | P0 | 3 SP | PB-02, PB-06 | โหลดตาม `ticketId`; แสดงเลขคิว ชื่อ วันเวลา สถานะ; รองรับ not found/API error | ID ถูกต้องแสดงข้อมูลครบ; ID ผิดแสดง not-found พร้อมกลับ; API error มี retry; refresh แล้วยังเห็น ticket เดิม |
| PB-08 | Patient ticket | ยกเลิก booking | P0 | 3 SP | PB-07 | เพิ่ม confirmation; update ผ่าน route `action`; ซ่อน/ปิดปุ่มตามสถานะ | `BOOKED` ยกเลิกได้; หลัง check-in/เริ่มตรวจยกเลิกไม่ได้; สำเร็จแล้วสถานะเปลี่ยนและ slot ว่าง; API error แสดงชัดเจน |
| PB-09 | Staff operations | แสดงคิวบน staff board | P0 | 5 SP | PB-02, PB-04 | ใช้ route `loader`; แสดงเลขคิว ชื่อ เวลา สถานะ; แยก active/completed/cancelled | ข้อมูลมาจาก API; มี empty state; API failure แสดง error และวิธี retry |
| PB-10 | Staff operations | เปลี่ยนสถานะตาม lifecycle | P0 | 5 SP | PB-09 | pure transition validator; action ต่อสถานะที่อนุญาต; API update; revalidate loader | flow `BOOKED` → `CHECKED_IN` → `WAITING_DOCTOR` → `IN_CONSULTATION` → `COMPLETED`; cancel ก่อน consultation; terminal ไปต่อไม่ได้; invalid transition ไม่เปลี่ยนข้อมูล; API error แสดง |
| PB-11 | UX | UI Tailwind และ responsive | P0 | 3 SP | PB-03 | กำหนด spacing/color/type; style navigation/form/badge/feedback; ตรวจ focus/labels | ใช้ได้บนมือถือและ desktop; input มี label; error ผูกกับ field; ปุ่มมี focus/disabled state; สถานะมีข้อความกำกับสี |
| PB-12 | Delivery | เตรียม flow สาธิต | P0 | 3 SP | PB-06–PB-10 | seed/reset instructions; ไล่ flow booking ถึง completion; ตรวจ validation, duplicate, missing ID, API down; บันทึก known issues | สาธิตจาก seed จนจบได้; error cases แสดง feedback; reload แล้วยังมีข้อมูลผ่าน json-server; แจ้ง P0 ที่ยังไม่เสร็จ |
| PB-13 | Enhancement | ค้นหาและกรองคิว | P1 | 2 SP | PB-09 | ค้นชื่อ/เลขคิว; filter สถานะ | ค้นหาและ filter ทำงานร่วมกัน; ล้างค่าแล้วคืนรายการ; ไม่มีผลลัพธ์แสดงข้อความ |
| PB-14 | Enhancement | ลงทะเบียน Walk-in | P2 | 3 SP | PB-10 | ฟอร์ม walk-in; สร้างคิวผ่าน API | Staff สร้างด้วยชื่อผู้ป่วยได้; สถานะเริ่ม `CHECKED_IN`; validation/API error ทำงาน |
| PB-15 | Enhancement | ประวัติการจอง | P2 | 3 SP | PB-07 | ค้นรายการเก่าตามชื่อหรือเลขคิว; link ไป ticket | เปิด ticket จากผลลัพธ์ได้; รองรับ no results และ API error |
| PB-16 | Enhancement | หลายแผนกและห้องตรวจ | P2 | 5 SP | PB-10 | เพิ่ม department/room data; เลือกห้องว่างและผูกกับคิว | เลือกได้เฉพาะห้องว่างของแผนกนั้น; ห้องที่ถูกใช้แล้วเลือกซ้ำไม่ได้ |

การติดตามผู้รับผิดชอบและสถานะงานแยกไว้ใน `WORK-TRACKER.md`

## 10. Recommended React Architecture & Folder Structure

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

## 11. MVP Scope & Definition of Done

### 9.1 Must-have (P0)
1. React SPA ใช้ Tailwind CSS และ React Router Data Mode
2. ใช้ `json-server` เก็บคิวและ REST API เป็นแหล่งข้อมูลหลัก; มี seed data สำหรับสาธิต
3. ใช้ Context และ `useReducer` กับ state ที่แชร์กันอย่างมีเหตุผล (เช่น role/demo UI state) โดยไม่ทำสำเนาคิวที่ API เป็นเจ้าของ
4. หน้าจองคิว มี validation ชื่อผู้ป่วย วันที่และช่วงเวลา พร้อมป้องกัน slot ซ้ำ
5. หน้า ticket แสดงหมายเลขคิวและสถานะ; หน้าเจ้าหน้าที่เปลี่ยนสถานะตาม flow ที่กำหนด และยกเลิกคิวก่อนเริ่มตรวจได้
6. รองรับ loading, empty state, API error, route not found และ validation error ด้วยข้อความที่ผู้ใช้เข้าใจได้

### 9.2 Should-have (P1)
ค้นหาคิวหรือกรองตามสถานะ, คิวตัวอย่างหลายรายการ และการจัดรูปแบบหน้าจอสำหรับมือถือ

### 9.3 Could-have (P2)
Walk-in, ประวัติการเข้ารับบริการ, หลายแผนก/หลายห้อง, priority queue, analytics และคำนวณเวลารอ

### 9.4 Suggested 4-day plan (ทีม 2 คน)
| วัน | เป้าหมาย |
| :--- | :--- |
| 1 | ตกลง schema/routes, ตั้ง React + Tailwind + Router + json-server และทำ layout/seed data |
| 2 | ทำหน้า booking, validation, สร้างคิวผ่าน API และแสดง ticket |
| 3 | ทำหน้า staff board, เปลี่ยนสถานะ/ยกเลิก และต่อ Context/Reducer ตาม state ที่ตกลง |
| 4 | รวมงาน, เติม loading/error/empty/not-found states, เก็บ responsive UI และซ้อม demo |

### 9.5 Definition of Done
ผู้ใช้จองคิวได้โดยข้อมูลผิดหรือ slot ซ้ำถูกปฏิเสธ ดู ticket ได้ และเจ้าหน้าที่เปลี่ยนสถานะจนเสร็จหรือยกเลิกได้ ข้อมูลคิวยังอยู่หลัง reload ผ่าน `json-server`; เมื่อ API ใช้งานไม่ได้หรือ route ไม่พบ แอปแสดงข้อผิดพลาดที่เหมาะสม



## คู่มือการใช้งานและการรีเซ็ตข้อมูล

### รีเซ็ตข้อมูลตั้งต้น
```bash
git checkout -- db.json
```

### ลำดับการใช้งานหลัก
1. เริ่มระบบด้วย `npm run dev:all` แล้วเปิด `http://localhost:5173`
2. **จองคิว (`/book`):** ตรวจ validation (ชื่ออย่างน้อย 2 ตัวอักษร, ห้ามเลือกวันย้อนหลัง, ต้องเลือกช่วงเวลา) แล้วจองคิวเพื่อรับ E-Ticket (`/queue/:ticketId`)
3. **ป้องกันจองซ้ำ:** กลับหน้า `/book` วันเดิม ช่วงเวลาที่จองแล้วจะแสดงสถานะ "เต็มแล้ว"
4. **จัดการคิว (`/clinic/board`):** สลับบทบาทเป็น `เจ้าหน้าที่` แล้วอัปเดตสถานะ `BOOKED → CHECKED_IN → WAITING_DOCTOR → IN_CONSULTATION → COMPLETED`
5. **ยกเลิกคิว:** ยกเลิกคิวสถานะ `BOOKED` เพื่อคืนช่วงเวลาให้กลับมาว่าง และรีเฟรชหน้าเพื่อยืนยันว่าข้อมูลถูกบันทึกใน `db.json`
6. **กรณีข้อผิดพลาด:** รองรับ URL ไม่พบ (`/unknown`), รหัสตั๋วไม่มี (`/queue/999`), และแจ้ง error พร้อมปุ่มลองใหม่เมื่อ API ไม่ตอบสนอง

### ขอบเขตปัจจุบัน
- รองรับแผนก `ทั่วไป` 1 แผนก
- ฟีเจอร์ต่อยอด PB-13 ถึง PB-16 (ค้นหา/กรอง, Walk-in, ประวัติการจอง, หลายแผนก/ห้องตรวจ) อยู่ในแผน P1–P2
