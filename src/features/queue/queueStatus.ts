import type { QueueStatus } from '../../types/queue'

export function isActiveQueueStatus(status: QueueStatus): boolean {
  return status !== 'COMPLETED' && status !== 'CANCELLED'
}
