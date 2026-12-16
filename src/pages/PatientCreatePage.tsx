import { Link, useActionData, useNavigation } from 'react-router'
import type { PatientActionData } from '../actions/patientActions'
import { PatientForm } from '../components/patients/PatientForm'

export function PatientCreatePage() {
  const actionData = useActionData() as PatientActionData | undefined
  const navigation = useNavigation()

  return (
    <section className="space-y-4">
      <Link to="/clinic/patients" className="text-sm text-blue-700">← กลับรายการผู้ป่วย</Link>
      <h1 className="text-3xl font-bold">เพิ่มผู้ป่วย</h1>
      <PatientForm actionData={actionData} isSubmitting={navigation.state === 'submitting'} />
    </section>
  )
}
