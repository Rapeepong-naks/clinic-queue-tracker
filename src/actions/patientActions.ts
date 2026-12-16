import type { ActionFunctionArgs } from 'react-router'
import { redirect } from 'react-router'
import { ApiError } from '../api/client'
import { createPatient, deletePatient, getPatientById, getPatients, updatePatient } from '../api/patients'
import { deleteQueue, getQueues } from '../api/queues'
import { isActiveQueueStatus } from '../features/queue/queueStatus'
import {
  isPhoneInUse,
  validatePatientDetails,
  withPatientPhoneLock,
} from '../features/patients/patientValidation'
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

export async function patientCreateAction({ request }: ActionFunctionArgs): Promise<PatientActionData | Response> {
  const values = readPatientForm(await request.formData())
  const errors = validatePatientDetails(values)
  if (Object.keys(errors).length) return { errors, values }

  try {
    return await withPatientPhoneLock(values.phone, async () => {
      const patients = await getPatients(request.signal)
      if (isPhoneInUse(patients, values.phone)) {
        return { errors: { phone: 'เบอร์โทรศัพท์นี้ถูกใช้กับผู้ป่วยรายอื่นแล้ว' }, values }
      }

      const patient = await createPatient({ id: crypto.randomUUID(), ...values }, request.signal)
      return redirect(`/clinic/patients/${patient.id}`)
    })
  } catch {
    return { errorMessage: 'บันทึกข้อมูลผู้ป่วยไม่สำเร็จ', values }
  }
}

export async function patientEditAction({ params, request }: ActionFunctionArgs): Promise<PatientActionData | Response> {
  const patientId = params.patientId
  if (!patientId) return { errorMessage: 'ไม่พบรหัสผู้ป่วย' }

  const values = readPatientForm(await request.formData())
  const errors = validatePatientDetails(values)
  if (Object.keys(errors).length) return { errors, values }

  try {
    return await withPatientPhoneLock(values.phone, async () => {
      const patients = await getPatients(request.signal)
      if (isPhoneInUse(patients, values.phone, patientId)) {
        return { errors: { phone: 'เบอร์โทรศัพท์นี้ถูกใช้กับผู้ป่วยรายอื่นแล้ว' }, values }
      }

      await updatePatient(patientId, values, request.signal)
      return redirect(`/clinic/patients/${patientId}`)
    })
  } catch {
    return { errorMessage: 'บันทึกการแก้ไขไม่สำเร็จ', values }
  }
}

export async function patientDeleteAction({ request }: ActionFunctionArgs): Promise<{ errorMessage?: string }> {
  const formData = await request.formData()
  const patientId = String(formData.get('patientId') ?? '').trim()
  if (!patientId) return { errorMessage: 'ไม่พบรหัสผู้ป่วย' }

  try {
    const patient = await getPatientById(patientId, request.signal)
    return await withPatientPhoneLock(patient.phone, async () => {
      const queues = await getQueues(request.signal)
      const patientQueues = queues.filter((queue) => queue.patientId === patientId)
      if (patientQueues.some((queue) => isActiveQueueStatus(queue.status))) {
        return { errorMessage: 'ลบไม่ได้ เพราะผู้ป่วยรายนี้ยังมีคิวที่กำลังดำเนินการอยู่' }
      }

      await Promise.all(
        patientQueues.map((queue) => deleteQueue(queue.id, request.signal)),
      )
      await deletePatient(patientId, request.signal)
      return {}
    })
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { errorMessage: 'ไม่พบข้อมูลผู้ป่วย อาจถูกลบไปแล้ว' }
    }

    return {
      errorMessage: 'ลบข้อมูลไม่สำเร็จ อาจมีบางรายการถูกลบไปแล้ว กรุณาโหลดหน้าใหม่แล้วลองอีกครั้ง',
    }
  }
}
