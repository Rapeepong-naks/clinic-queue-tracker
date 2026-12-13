import {
  Link,
  useLoaderData,
  useNavigation,
  useRevalidator,
} from 'react-router'
import { getTicketStatusMeta } from '../features/ticket/ticketStatus'
import type { StaffBoardLoaderResult } from '../loaders/staffBoardLoader'

export function StaffBoardPage() {
  const { queues, errorMessage } = useLoaderData() as StaffBoardLoaderResult
  const navigation = useNavigation()
  const revalidator = useRevalidator()

  const isLoading =
    navigation.state === 'loading' || revalidator.state === 'loading'

  const sections = [
    {
      title: 'คิวที่กำลังดำเนินการ',
      emptyText: 'ยังไม่มีคิวที่กำลังดำเนินการ',
      items: queues.filter(
        (q) => q.status !== 'COMPLETED' && q.status !== 'CANCELLED',
      ),
    },
    {
      title: 'เสร็จสิ้นแล้ว',
      emptyText: 'ยังไม่มีคิวที่เสร็จสิ้น',
      items: queues.filter((q) => q.status === 'COMPLETED'),
    },
    {
      title: 'ยกเลิกแล้ว',
      emptyText: 'ยังไม่มีคิวที่ยกเลิก',
      items: queues.filter((q) => q.status === 'CANCELLED'),
    },
  ]

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">กระดานจัดการคิว</h1>
          <p className="mt-1 text-sm text-slate-600">
            รายการคิวทั้งหมดแยกตามสถานะการให้บริการ
          </p>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => revalidator.revalidate()}
          className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {isLoading ? 'กำลังอัปเดต...' : 'รีเฟรชรายการ'}
        </button>
      </div>

      {isLoading && (
        <p className="rounded-md bg-slate-100 px-4 py-2 text-sm text-slate-700">
          กำลังโหลดรายการคิว...
        </p>
      )}

      {errorMessage ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={() => revalidator.revalidate()}
            className="mt-2 rounded bg-red-700 px-3 py-1 text-white"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : queues.length === 0 ? (
        <div className="rounded-md border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          ยังไม่มีรายการคิวในระบบ
        </div>
      ) : (
        <div className="space-y-8">
          {sections.map((section) => (
            <div key={section.title} className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-900">
                {section.title} ({section.items.length})
              </h2>

              {section.items.length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                  {section.emptyText}
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {section.items.map((queue) => {
                    const statusMeta = getTicketStatusMeta(queue.status)

                    return (
                      <article
                        key={queue.id}
                        className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/queue/${queue.id}`}
                              className="text-lg font-bold text-slate-900 hover:text-blue-700"
                            >
                              {queue.ticketNumber}
                            </Link>
                            <p className="text-sm font-medium text-slate-700">
                              {queue.patientName}
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClassName}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          แผนก{queue.department} • {queue.appointmentDate} เวลา{' '}
                          {queue.timeSlot}
                        </p>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}