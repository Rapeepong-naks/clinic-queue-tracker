import type { QueueStatus } from '../../types/queue'

export function canCancelTicket(status: QueueStatus): boolean {
  return status === 'BOOKED'
}
