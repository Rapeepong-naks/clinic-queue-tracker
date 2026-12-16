import { redirect, type ActionFunctionArgs } from 'react-router'
import { createQueue, getQueues } from '../api/queues'
import { createPatient, deletePatient, getPatients } from '../api/patients'
import {
  generateNextTicketNumber,
  validateBookingInput,
  type BookingFieldErrors,
} from '../features/booking/bookingForm'
import { CLINIC_DEPARTMENTS } from '../features/booking/slots'
import { isSlotBooked } from '../features/booking/slotAvailability'
import { withPatientPhoneLock } from '../features/patients/patientValidation'
import type { QueueTicket } from '../types/queue'

export type BookingActionData = {
  fieldErrors?: BookingFieldErrors
  formError?: string
  values?: {
    patientName: string
    phone: string
    department: string
    appointmentDate: string
    timeSlot: string
  }
}

export async function bookingAction({
  request,
}: ActionFunctionArgs): Promise<BookingActionData | Response> {
  const formData = await request.formData()

  const patientName = String(formData.get('patientName') ?? '')
  const phone = String(formData.get('phone') ?? '').trim()
  const department =
    String(formData.get('department') ?? '') || CLINIC_DEPARTMENTS[0]
  const appointmentDate = String(formData.get('appointmentDate') ?? '')
  const timeSlot = String(formData.get('timeSlot') ?? '')

  const values = { patientName, phone, department, appointmentDate, timeSlot }
  const fieldErrors = validateBookingInput(values)

  const isValidDepartment = CLINIC_DEPARTMENTS.some(
    (clinicDepartment) => clinicDepartment === department,
  )

  if (!isValidDepartment) {
    return { formError: 'แผนกที่เลือกไม่ถูกต้อง', values }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values }
  }

  try {
    const createBooking = async () => {
      const latestQueues = await getQueues(request.signal)

      if (isSlotBooked(latestQueues, appointmentDate, department, timeSlot)) {
        return {
          fieldErrors: {
            timeSlot: 'ช่วงเวลานี้ถูกจองไปแล้ว กรุณาเลือกช่วงเวลาอื่น',
          },
          values,
        }
      }

      return withPatientPhoneLock(phone, async () => {
        const patients = await getPatients(request.signal)
        const existingPatients = patients.filter((patient) => patient.phone === phone)
        if (existingPatients.length > 1) {
          return {
            formError: 'พบผู้ป่วยหลายรายใช้เบอร์นี้ กรุณาให้เจ้าหน้าที่ตรวจสอบข้อมูลก่อนจอง',
            values,
          }
        }

        const existingPatient = existingPatients[0]
        if (existingPatient && existingPatient.patientName !== patientName.trim()) {
          return { formError: 'เบอร์โทรศัพท์นี้ผูกกับชื่อผู้ป่วยอื่นอยู่แล้ว', values }
        }

        let newlyCreatedPatient: Awaited<ReturnType<typeof createPatient>> | undefined
        const patient = existingPatient ?? (newlyCreatedPatient = await createPatient({
          id: crypto.randomUUID(),
          patientName: patientName.trim(),
          phone,
        }, request.signal))

        const now = new Date().toISOString()
        const newTicket: QueueTicket = {
          id: crypto.randomUUID(),
          ticketNumber: generateNextTicketNumber(
            latestQueues,
            department,
            appointmentDate,
          ),
          patientId: patient.id,
          patientName: patient.patientName,
          department,
          appointmentDate,
          timeSlot,
          status: 'BOOKED',
          createdAt: now,
          updatedAt: now,
        }

        try {
          const created = await createQueue(newTicket, request.signal)
          return redirect(`/queue/${created.id}`)
        } catch (error) {
          if (newlyCreatedPatient) {
            try {
              await deletePatient(newlyCreatedPatient.id)
            } catch {
              return {
                formError: 'จองคิวไม่สำเร็จ และลบข้อมูลผู้ป่วยที่สร้างค้างไว้ไม่สำเร็จ กรุณาติดต่อเจ้าหน้าที่',
                values,
              }
            }
          }

          throw error
        }
      })
    }

    return navigator.locks
      ? await navigator.locks.request(
          `medqueue-booking:${department}:${appointmentDate}`,
          createBooking,
        )
      : await createBooking()
  } catch {
    return {
      formError: 'ไม่สามารถบันทึกการจองได้ กรุณาลองใหม่อีกครั้ง',
      values,
    }
  }
}
