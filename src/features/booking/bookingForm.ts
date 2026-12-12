import type { QueueTicket } from '../../types/queue'
import { TIME_SLOTS } from './slots'

export type BookingInput = {
  patientName: string
  department: string
  appointmentDate: string
  timeSlot: string
}

export type BookingFieldErrors = {
  patientName?: string
  appointmentDate?: string
  timeSlot?: string
}

export function validateBookingInput(input: BookingInput): BookingFieldErrors {
  const errors: BookingFieldErrors = {}
  const trimmedName = input.patientName.trim()

  if (trimmedName.length < 2) {
    errors.patientName = 'กรุณาระบุชื่อผู้ป่วยอย่างน้อย 2 ตัวอักษร'
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.appointmentDate)) {
    errors.appointmentDate = 'กรุณาเลือกวันที่นัดหมาย'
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
  // นับรวมทุกคิวของวันและแผนกนั้น (รวมที่ CANCELLED) เพื่อไม่ให้เลขคิวซ้ำ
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