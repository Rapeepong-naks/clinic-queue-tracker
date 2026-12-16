import { Form, Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router'
import type { PatientsLoaderResult } from '../loaders/patientsLoader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { isActiveQueueStatus } from '../features/queue/queueStatus'

export function PatientsPage() {
  const { patients, queues, errorMessage } = useLoaderData() as PatientsLoaderResult
  const actionData = useActionData() as { errorMessage?: string } | undefined
  const navigation = useNavigation()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const matchingPatients = patients.filter((patient) =>
    `${patient.patientName} ${patient.phone}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">ทะเบียนคลินิก</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">จัดการผู้ป่วย</h1>
          <p className="mt-2 text-sm text-slate-500">ข้อมูลผู้ป่วยและคิวที่เชื่อมโยงกัน</p>
        </div>
        <Link className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-800" to="/clinic/patients/new">
          <span aria-hidden="true" className="text-lg leading-none">+</span> เพิ่มผู้ป่วย
        </Link>
      </div>

      <Card className="flex flex-wrap items-end justify-between gap-4">
        <label className="block w-full max-w-lg text-sm font-semibold text-slate-700" htmlFor="patient-search">
          ค้นหาชื่อหรือเบอร์โทรศัพท์
          <span className="relative mt-1.5 block">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">⌕</span>
            <input
              id="patient-search"
              value={query}
              onChange={(event) => setSearchParams(event.target.value ? { q: event.target.value } : {})}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              placeholder="พิมพ์ชื่อหรือเบอร์โทร..."
            />
          </span>
        </label>
        <p className="text-xs font-medium text-slate-500">แสดง {matchingPatients.length} จาก {patients.length} ราย</p>
      </Card>

      {(errorMessage || actionData?.errorMessage) && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700" role="alert">
          {errorMessage ?? actionData?.errorMessage}
        </p>
      )}

      {navigation.state === 'loading' && <p role="status">กำลังโหลดข้อมูล...</p>}
      {matchingPatients.length === 0 ? (
        <EmptyState title="ไม่พบผู้ป่วย" description="ลองเปลี่ยนคำค้นหาหรือเพิ่มข้อมูลผู้ป่วยใหม่" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {matchingPatients.map((patient) => {
            const patientQueues = queues.filter((queue) => queue.patientId === patient.id)
            const activeQueueCount = patientQueues.filter((queue) => isActiveQueueStatus(queue.status)).length
            const historyQueueCount = patientQueues.length - activeQueueCount
            return (
              <Card key={patient.id} className="transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-50 text-sm font-extrabold text-blue-700" aria-hidden="true">
                    {patient.patientName.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-bold text-slate-900">{patient.patientName}</h2>
                    <p className="mt-1 text-sm text-slate-500">{patient.phone}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">{activeQueueCount} คิวกำลังดำเนินการ</span>
                </div>
                {historyQueueCount > 0 && (
                  <p className="mt-3 text-xs text-slate-500">
                    มีประวัติคิวเก่า {historyQueueCount} รายการ ซึ่งจะถูกลบพร้อมผู้ป่วย
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4">
                  <Link className="text-sm font-bold text-blue-700 hover:text-blue-900" to={`/clinic/patients/${patient.id}`}>ดูข้อมูล <span aria-hidden="true">→</span></Link>
                  <Link className="text-sm font-semibold text-slate-600 hover:text-slate-900" to={`/clinic/patients/${patient.id}/edit`}>แก้ไข</Link>
                  <Form method="post" onSubmit={(event) => {
                    const historyMessage = historyQueueCount > 0
                      ? ` และประวัติคิวเก่า ${historyQueueCount} รายการ`
                      : ''
                    if (!window.confirm(`ลบข้อมูลผู้ป่วย ${patient.patientName}${historyMessage} หรือไม่?`)) event.preventDefault()
                  }}>
                    <input type="hidden" name="patientId" value={patient.id} />
                    <Button className="px-3 py-1.5 text-xs" type="submit" variant="danger" disabled={activeQueueCount > 0}>ลบ</Button>
                  </Form>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}
