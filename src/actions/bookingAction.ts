import { redirect, type ActionFunctionArgs } from 'react-router'
import { createQueue, getQueues } from '../api/queues'
import { createPatient, getPatients } from '../api/patients'
import {
  generateNextTicketNumber,
  validateBookingInput,
  type BookingFieldErrors,
} from '../features/booking/bookingForm'
import { CLINIC_DEPARTMENTS } from '../features/booking/slots'
import { isSlotBooked } from '../features/booking/slotAvailability'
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
    const latestQueues = await getQueues(request.signal)

    if (isSlotBooked(latestQueues, appointmentDate, department, timeSlot)) {
      return {
        fieldErrors: {
          timeSlot: 'ช่วงเวลานี้ถูกจองไปแล้ว กรุณาเลือกช่วงเวลาอื่น',
        },
        values,
      }
    }

    const patients = await getPatients(request.signal)
    const existingPatient = patients.find((patient) => patient.phone === phone)
    if (existingPatient && existingPatient.patientName !== patientName.trim()) {
      return { formError: 'เบอร์โทรศัพท์นี้ผูกกับชื่อผู้ป่วยอื่นอยู่แล้ว', values }
    }
    const patient = existingPatient ?? await createPatient({
      id: crypto.randomUUID(),
      patientName: patientName.trim(),
      phone,
    }, request.signal)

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

    const created = await createQueue(newTicket, request.signal)
    return redirect(`/queue/${created.id}`)
  } catch {
    return {
      formError: 'ไม่สามารถบันทึกการจองได้ กรุณาลองใหม่อีกครั้ง',
      values,
    }
  }
}
