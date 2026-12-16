import {
  Form,
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useRevalidator,
} from 'react-router'
import type { StaffBoardActionData } from '../actions/staffBoardAction'
import {
  getAllowedNextStatuses,
  getTransitionLabel,
} from '../features/staff/queueTransitions'
import type { StaffBoardLoaderResult } from '../loaders/staffBoardLoader'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { QueueCard } from '../components/ui/QueueCard'
import { isActiveQueueStatus } from '../features/queue/queueStatus'

export function StaffBoardPage() {
  const { queues, errorMessage } = useLoaderData() as StaffBoardLoaderResult
  const navigation = useNavigation()
  const revalidator = useRevalidator()
  const actionData = useActionData() as StaffBoardActionData | undefined
  const isSubmitting = navigation.state === 'submitting'

  const isLoading =
    navigation.state === 'loading' || revalidator.state === 'loading'

  const sections = [
    {
      title: 'คิวที่กำลังดำเนินการ',
      emptyText: 'ยังไม่มีคิวที่กำลังดำเนินการ',
      items: queues.filter((queue) => isActiveQueueStatus(queue.status)),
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
    <section className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">มุมมองเจ้าหน้าที่</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">กระดานจัดการคิว</h1>
          <p className="mt-2 text-sm text-slate-500">
            รายการคิวทั้งหมดแยกตามสถานะการให้บริการ
          </p>
        </div>

        <Button
          variant="secondary"
          type="button"
          disabled={isLoading}
          onClick={() => revalidator.revalidate()}
        >
          {isLoading ? 'กำลังอัปเดต...' : 'รีเฟรชรายการ'}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {sections.map((section, index) => (
          <div key={section.title} className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-sm shadow-slate-200/30">
            <div>
              <p className="text-xs font-semibold text-slate-500">{section.title}</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{section.items.length}</p>
            </div>
            <span className={`grid size-10 place-items-center rounded-xl text-lg ${index === 0 ? 'bg-blue-50 text-blue-700' : index === 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`} aria-hidden="true">
              {index === 0 ? '◷' : index === 1 ? '✓' : '×'}
            </span>
          </div>
        ))}
      </div>

      {isLoading && (
          <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800" role="status">
          กำลังโหลดรายการคิว...
        </p>
      )}

      {actionData?.error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {actionData.error}
        </p>
      )}

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700" role="alert">
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={() => revalidator.revalidate()}
            className="mt-3 rounded-lg bg-rose-700 px-3.5 py-2 font-semibold text-white"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : queues.length === 0 ? (
        <EmptyState title="ยังไม่มีรายการคิวในระบบ" />
      ) : (
        <div className="space-y-7">
          {sections.map((section) => (
            <div key={section.title} className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-blue-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900">{section.title}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">{section.items.length}</span>
              </div>

              {section.items.length === 0 ? (
                <EmptyState title={section.emptyText} />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {section.items.map((queue) => {
                    const nextStatuses = getAllowedNextStatuses(queue.status)

                    return (
                      <QueueCard key={queue.id} queue={queue}>
                        <div className="mb-3 flex items-center justify-between">
                          <Link className="text-sm font-medium text-blue-700" to={`/clinic/patients/${queue.patientId}`}>
                            ดูประวัติผู้ป่วย
                          </Link>
                        </div>
                        {nextStatuses.length > 0 && (
                          <Form method="post" className="flex flex-wrap gap-2">
                            <input type="hidden" name="ticketId" value={queue.id} />
                            {nextStatuses.map((nextStatus) => (
                              <button
                                key={nextStatus}
                                type="submit"
                                name="nextStatus"
                                value={nextStatus}
                                disabled={isSubmitting}
                                className={`rounded-md px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                                  nextStatus === 'CANCELLED'
                                    ? 'border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                              >
                                {getTransitionLabel(nextStatus)}
                              </button>
                            ))}
                          </Form>
                        )}
                      </QueueCard>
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
