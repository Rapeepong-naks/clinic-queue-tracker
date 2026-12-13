import type { QueueStatus, QueueTicketChanges } from '../../types/queue'

const ALLOWED_TRANSITIONS: Record<QueueStatus, readonly QueueStatus[]> = {
  BOOKED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: ['WAITING_DOCTOR', 'CANCELLED'],
  WAITING_DOCTOR: ['IN_CONSULTATION', 'CANCELLED'],
  IN_CONSULTATION: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
}

const TRANSITION_LABELS: Partial<Record<QueueStatus, string>> = {
  CHECKED_IN: 'เช็กอิน',
  WAITING_DOCTOR: 'ส่งรอพบแพทย์',
  IN_CONSULTATION: 'เรียกเข้าห้องตรวจ',
  COMPLETED: 'เสร็จสิ้นการตรวจ',
  CANCELLED: 'ยกเลิกคิว',
}

export function getAllowedNextStatuses(
  status: QueueStatus,
): readonly QueueStatus[] {
  return ALLOWED_TRANSITIONS[status]
}

export function canTransitionStatus(
  from: QueueStatus,
  to: QueueStatus,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to)
}

export function getTransitionLabel(nextStatus: QueueStatus): string {
  return TRANSITION_LABELS[nextStatus] ?? nextStatus
}

export function buildStatusUpdateChanges(
  nextStatus: QueueStatus,
  updatedAt = new Date().toISOString(),
): QueueTicketChanges {
  return {
    status: nextStatus,
    updatedAt,
  }
}
