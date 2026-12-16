import type { ActionFunctionArgs } from 'react-router'
import { redirect } from 'react-router'
import { createPatient, deletePatient, updatePatient } from '../api/patients'
import { getQueues } from '../api/queues'
import type { Patient } from '../types/queue'

export type PatientFormValues = Pick<Patient, 'patientName' | 'phone'>

export type PatientActionData = {
  errors?: Partial<Record<keyof PatientFormValues, string>>
  errorMessage?: string
  values?: PatientFormValues
}

function readPatientForm(formData: FormData): PatientFormValues {
  return {
    patientName: String(formData.get('patientName') ?? '').trim(),
    phone: String(formData.get('phone') ?? '').trim(),
  }
}

function validatePatient(values: PatientFormValues): NonNullable<PatientActionData['errors']> {
  const errors: NonNullable<PatientActionData['errors']> = {}
  if (values.patientName.length < 2) errors.patientName = 'กรุณาระบุชื่ออย่างน้อย 2 ตัวอักษร'
  if (!/^0\d{8,9}$/.test(values.phone)) errors.phone = 'กรุณากรอกเบอร์โทร 9-10 หลัก ขึ้นต้นด้วย 0'
  return errors
}

export async function patientCreateAction({ request }: ActionFunctionArgs): Promise<PatientActionData | Response> {
  const values = readPatientForm(await request.formData())
  const errors = validatePatient(values)
  if (Object.keys(errors).length) return { errors, values }

  try {
    const patient = await createPatient({ id: crypto.randomUUID(), ...values }, request.signal)
    return redirect(`/clinic/patients/${patient.id}`)
  } catch {
    return { errorMessage: 'บันทึกข้อมูลผู้ป่วยไม่สำเร็จ', values }
  }
}

export async function patientEditAction({ params, request }: ActionFunctionArgs): Promise<PatientActionData | Response> {
  const patientId = params.patientId
  if (!patientId) return { errorMessage: 'ไม่พบรหัสผู้ป่วย' }

  const values = readPatientForm(await request.formData())
  const errors = validatePatient(values)
  if (Object.keys(errors).length) return { errors, values }

  try {
    await updatePatient(patientId, values, request.signal)
    return redirect(`/clinic/patients/${patientId}`)
  } catch {
    return { errorMessage: 'บันทึกการแก้ไขไม่สำเร็จ', values }
  }
}

export async function patientDeleteAction({ request }: ActionFunctionArgs): Promise<{ errorMessage?: string }> {
  const formData = await request.formData()
  const patientId = String(formData.get('patientId') ?? '').trim()
  if (!patientId) return { errorMessage: 'ไม่พบรหัสผู้ป่วย' }

  try {
    const queues = await getQueues(request.signal)
    if (queues.some((queue) => queue.patientId === patientId)) {
      return { errorMessage: 'ลบไม่ได้ เพราะผู้ป่วยรายนี้มีประวัติคิวอยู่' }
    }
    await deletePatient(patientId, request.signal)
    return {}
  } catch {
    return { errorMessage: 'ลบข้อมูลผู้ป่วยไม่สำเร็จ' }
  }
}
