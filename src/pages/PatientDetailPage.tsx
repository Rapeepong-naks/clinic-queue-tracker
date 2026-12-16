import { Link, useLoaderData } from 'react-router'
import type { PatientDetailLoaderResult } from '../loaders/patientsLoader'
import { QueueCard } from '../components/ui/QueueCard'
import { EmptyState } from '../components/ui/EmptyState'

export function PatientDetailPage() {
  const { patient, queues, errorMessage } = useLoaderData() as PatientDetailLoaderResult

  if (errorMessage) return <EmptyState title="โหลดข้อมูลไม่สำเร็จ" description={errorMessage} />
  if (!patient) return <EmptyState title="ไม่พบผู้ป่วย" />

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link to="/clinic/patients" className="text-sm text-blue-700">← รายชื่อผู้ป่วย</Link>
          <h1 className="mt-2 text-3xl font-bold">{patient.patientName}</h1>
          <p className="text-slate-600">เบอร์โทรศัพท์ {patient.phone}</p>
        </div>
        <Link className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700" to={`/clinic/patients/${patient.id}/edit`}>แก้ไข</Link>
      </div>
      <h2 className="text-xl font-semibold">ประวัติคิว</h2>
      {queues.length === 0 ? (
        <EmptyState title="ยังไม่มีคิว" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {queues.map((queue) => <QueueCard key={queue.id} queue={queue} />)}
        </div>
      )}
    </section>
  )
}
