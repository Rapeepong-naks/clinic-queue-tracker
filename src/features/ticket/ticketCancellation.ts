import type { QueueStatus, QueueTicketChanges } from '../../types/queue'

export function canCancelTicket(status: QueueStatus): boolean {
  return status === 'BOOKED'
}

export function buildCancelledQueueChanges(
  updatedAt = new Date().toISOString(),
): QueueTicketChanges {
  return {
    status: 'CANCELLED',
    updatedAt,
  }
}