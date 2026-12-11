import { request } from "./client";
import type { QueueTicket, QueueTicketChanges } from "../types/queue";

export function getQueues(): Promise<QueueTicket[]> {
  return request<QueueTicket[]>('/queues')
}

export function getQueueById(id: string): Promise<QueueTicket> {
  return request<QueueTicket>(`/queues/${encodeURIComponent(id)}`)
}

export function createQueue(queue: QueueTicket): Promise<QueueTicket> {
  return request<QueueTicket>('/queues', {
    method: 'POST',
    body: JSON.stringify(queue),
  })
}

export function updateQueue(
  id: string,
  changes: QueueTicketChanges,
): Promise<QueueTicket> {
  return request<QueueTicket>(`/queues/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  })
}

export async function deleteQueue(id: string): Promise<void> {
  await request<QueueTicket>(`/queues/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}