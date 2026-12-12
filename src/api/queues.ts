import { request } from './client'
import type { QueueTicket, QueueTicketChanges } from '../types/queue'

export function getQueues(signal?: AbortSignal): Promise<QueueTicket[]> {
  return request<QueueTicket[]>('/queues', { signal })
}

export function getQueueById(
  id: string,
  signal?: AbortSignal,
): Promise<QueueTicket> {
  return request<QueueTicket>(`/queues/${encodeURIComponent(id)}`, { signal })
}

export function createQueue(
  queue: QueueTicket,
  signal?: AbortSignal,
): Promise<QueueTicket> {
  return request<QueueTicket>('/queues', {
    method: 'POST',
    body: JSON.stringify(queue),
    signal,
  })
}

export function updateQueue(
  id: string,
  changes: QueueTicketChanges,
  signal?: AbortSignal,
): Promise<QueueTicket> {
  return request<QueueTicket>(`/queues/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
    signal,
  })
}

export async function deleteQueue(
  id: string,
  signal?: AbortSignal,
): Promise<void> {
  await request<QueueTicket>(`/queues/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    signal,
  })
}