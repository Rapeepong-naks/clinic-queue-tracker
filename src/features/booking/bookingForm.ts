import type { QueueTicket } from '../../types/queue'
import { validatePatientDetails, type PatientDetailsErrors } from '../patients/patientValidation'
import { TIME_SLOTS } from './slots'

export type BookingInput = {
  patientName: string
  phone: string
  department: string
  appointmentDate: string
  timeSlot: string
}

export type BookingFieldErrors = PatientDetailsErrors & {
  appointmentDate?: string
  timeSlot?: string
}

export function getTodayDateString(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getMaxBookingDateString(now = new Date()): string {
  const lastBookableDate = new Date(now)
  lastBookableDate.setDate(lastBookableDate.getDate() + 30)
  return getTodayDateString(lastBookableDate)
}

export function validateBookingInput(
  input: BookingInput,
  now = new Date(),
): BookingFieldErrors {
  const errors: BookingFieldErrors = validatePatientDetails(input)
  const today = getTodayDateString(now)
  const date = new Date(`${input.appointmentDate}T00:00:00`)
  const isValidDate =
    /^\d{4}-\d{2}-\d{2}$/.test(input.appointmentDate) &&
    !Number.isNaN(date.getTime()) &&
    getTodayDateString(date) === input.appointmentDate

  if (!isValidDate) {
    errors.appointmentDate = 'กรุณาเลือกวันที่นัดหมาย'
  } else if (input.appointmentDate < today) {
    errors.appointmentDate = 'ไม่สามารถเลือกวันที่ย้อนหลังได้'
  } else if (input.appointmentDate > getMaxBookingDateString(now)) {
    errors.appointmentDate = 'สามารถจองล่วงหน้าได้ไม่เกิน 30 วัน'
  }

  const isValidSlot = TIME_SLOTS.some((slot) => slot === input.timeSlot)
  if (!isValidSlot) {
    errors.timeSlot = 'กรุณาเลือกช่วงเวลา'
  }

  return errors
}

export function generateNextTicketNumber(
  queues: QueueTicket[],
  department: string,
  appointmentDate: string,
  prefix = 'MED',
): string {
  const matchingQueues = queues.filter(
    (queue) =>
      queue.department === department &&
      queue.appointmentDate === appointmentDate,
  )

  let maxSequence = 0

  for (const queue of matchingQueues) {
    const match = queue.ticketNumber.match(/-(\d+)$/)
    if (match) {
      const num = Number(match[1])
      if (num > maxSequence) {
        maxSequence = num
      }
    }
  }

  const nextSequence = String(maxSequence + 1).padStart(3, '0')
  return `${prefix}-${nextSequence}`
}
