import { Link } from 'react-router'
import type { PropsWithChildren } from 'react'
import type { QueueTicket } from '../../types/queue'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'

type QueueCardProps = PropsWithChildren<{
  queue: QueueTicket
}>

export function QueueCard({ queue, children }: QueueCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link className="text-lg font-bold text-blue-700 hover:underline" to={`/queue/${queue.id}`}>
            {queue.ticketNumber}
          </Link>
          <p className="text-sm font-medium text-slate-700">{queue.patientName}</p>
          <p className="mt-2 text-xs text-slate-500">
            {queue.department} · {queue.appointmentDate} · {queue.timeSlot}
          </p>
        </div>
        <StatusBadge status={queue.status} />
      </div>
      {children && <div className="mt-4 border-t border-slate-100 pt-3">{children}</div>}
    </Card>
  )
}
