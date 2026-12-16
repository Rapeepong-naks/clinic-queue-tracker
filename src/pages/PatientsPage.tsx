import { Form, Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router'
import type { PatientsLoaderResult } from '../loaders/patientsLoader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'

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
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">จัดการผู้ป่วย</h1>
          <p className="mt-1 text-sm text-slate-600">ข้อมูลผู้ป่วยและคิวที่เชื่อมโยงกัน</p>
        </div>
        <Link className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700" to="/clinic/patients/new">เพิ่มผู้ป่วย</Link>
      </div>

      <label className="block max-w-md text-sm font-medium text-slate-700" htmlFor="patient-search">
        ค้นหาชื่อหรือเบอร์โทร
        <input
          id="patient-search"
          value={query}
          onChange={(event) => setSearchParams(event.target.value ? { q: event.target.value } : {})}
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
          placeholder="พิมพ์เพื่อค้นหา..."
        />
      </label>

      {(errorMessage || actionData?.errorMessage) && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700" role="alert">
          {errorMessage ?? actionData?.errorMessage}
        </p>
      )}

      {navigation.state === 'loading' && <p role="status">กำลังโหลดข้อมูล...</p>}
      {matchingPatients.length === 0 ? (
        <EmptyState title="ไม่พบผู้ป่วย" description="ลองเปลี่ยนคำค้นหาหรือเพิ่มข้อมูลผู้ป่วยใหม่" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {matchingPatients.map((patient) => {
            const queueCount = queues.filter((queue) => queue.patientId === patient.id).length
            return (
              <Card key={patient.id}>
                <h2 className="font-semibold">{patient.patientName}</h2>
                <p className="mt-1 text-sm text-slate-600">{patient.phone}</p>
                <p className="mt-1 text-xs text-slate-500">มีคิวที่เชื่อมอยู่ {queueCount} รายการ</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link className="text-sm font-medium text-blue-700" to={`/clinic/patients/${patient.id}`}>ดูข้อมูล</Link>
                  <Link className="text-sm font-medium text-blue-700" to={`/clinic/patients/${patient.id}/edit`}>แก้ไข</Link>
                  <Form method="post" onSubmit={(event) => {
                    if (!window.confirm(`ลบข้อมูลผู้ป่วย ${patient.patientName} หรือไม่?`)) event.preventDefault()
                  }}>
                    <input type="hidden" name="patientId" value={patient.id} />
                    <Button type="submit" variant="danger" disabled={queueCount > 0}>ลบ</Button>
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
