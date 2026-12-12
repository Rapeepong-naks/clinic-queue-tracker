import type { QueueStatus } from '../../types/queue'

export type TicketStatusMeta = {
  label: string
  badgeClassName: string
}

const TICKET_STATUS_META: Record<QueueStatus, TicketStatusMeta> = {
  BOOKED: {
    label: 'จองแล้ว',
    badgeClassName: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  CHECKED_IN: {
    label: 'เช็กอินแล้ว',
    badgeClassName: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  WAITING_DOCTOR: {
    label: 'รอพบแพทย์',
    badgeClassName: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  IN_CONSULTATION: {
    label: 'กำลังพบแพทย์',
    badgeClassName: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  COMPLETED: {
    label: 'เสร็จสิ้น',
    badgeClassName: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  CANCELLED: {
    label: 'ยกเลิกแล้ว',
    badgeClassName: 'bg-rose-50 text-rose-700 border-rose-200',
  },
}

export function getTicketStatusMeta(status: QueueStatus): TicketStatusMeta {
  return TICKET_STATUS_META[status]
}