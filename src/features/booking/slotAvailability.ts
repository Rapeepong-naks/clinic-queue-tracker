import type { QueueTicket } from '../../types/queue'
import { TIME_SLOTS, type TimeSlot } from './slots'

export type SlotOption = {
  timeSlot: TimeSlot
  isBooked: boolean
}

export function isSlotBooked(
  queues: QueueTicket[],
  appointmentDate: string,
  department: string,
  timeSlot: string,
): boolean {
  return queues.some(
    (queue) =>
      queue.appointmentDate === appointmentDate &&
      queue.department === department &&
      queue.timeSlot === timeSlot &&
      queue.status !== 'CANCELLED',
  )
}

export function getSlotOptions(
  queues: QueueTicket[],
  appointmentDate: string,
  department: string,
): SlotOption[] {
  return TIME_SLOTS.map((timeSlot) => ({
    timeSlot,
    isBooked: isSlotBooked(queues, appointmentDate, department, timeSlot),
  }))
}
