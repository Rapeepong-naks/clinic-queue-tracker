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
          <Link className="text-lg font-extrabold tracking-tight text-slate-900 transition hover:text-blue-700" to={`/queue/${queue.id}`}>
            {queue.ticketNumber}
          </Link>
          <p className="mt-1 text-sm font-semibold text-slate-700">{queue.patientName}</p>
          <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
            <span>{queue.department}</span><span>{queue.appointmentDate}</span><span>{queue.timeSlot}</span>
          </p>
        </div>
        <StatusBadge status={queue.status} />
      </div>
      {children && <div className="mt-4 border-t border-slate-100 pt-3">{children}</div>}
    </Card>
  )
}
