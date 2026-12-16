import { Link, useActionData, useLoaderData, useNavigation } from 'react-router'
import type { PatientActionData } from '../actions/patientActions'
import type { Patient } from '../types/queue'
import { PatientForm } from '../components/patients/PatientForm'
import { EmptyState } from '../components/ui/EmptyState'

export function PatientEditPage() {
  const { patient, errorMessage } = useLoaderData() as { patient: Patient | null; errorMessage: string | null }
  const actionData = useActionData() as PatientActionData | undefined
  const navigation = useNavigation()

  if (errorMessage) return <EmptyState title="โหลดข้อมูลไม่สำเร็จ" description={errorMessage} />
  if (!patient) return <EmptyState title="ไม่พบผู้ป่วย" />

  return (
    <section className="space-y-4">
      <Link to={`/clinic/patients/${patient.id}`} className="text-sm text-blue-700">← กลับข้อมูลผู้ป่วย</Link>
      <h1 className="text-3xl font-bold">แก้ไขข้อมูลผู้ป่วย</h1>
      <PatientForm patient={patient} actionData={actionData} isSubmitting={navigation.state === 'submitting'} />
    </section>
  )
}
