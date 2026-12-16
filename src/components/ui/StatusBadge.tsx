import type { QueueStatus } from '../../types/queue'
import { getTicketStatusMeta } from '../../features/ticket/ticketStatus'

type StatusBadgeProps = {
  status: QueueStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = getTicketStatusMeta(status)

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badgeClassName}`}>
      {meta.label}
    </span>
  )
}
