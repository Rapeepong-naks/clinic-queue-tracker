import type { QueueTicket } from '../../types/queue'
import { TIME_SLOTS, type TimeSlot } from './slots'

export type SlotOption = {
  timeSlot: TimeSlot
  isBooked: boolean
}

export function getSlotOptions(
  queues: QueueTicket[],
  appointmentDate: string,
  department: string,
): SlotOption[] {

  const bookedSlots = new Set(
    queues
      .filter(
        (queue) =>
          queue.appointmentDate === appointmentDate &&
          queue.department === department &&
          queue.status !== 'CANCELLED',
      )
      .map((queue) => queue.timeSlot),
  )

  return TIME_SLOTS.map((timeSlot) => ({
    timeSlot,
    isBooked: bookedSlots.has(timeSlot),
  }))
}