import type { LoaderFunctionArgs } from 'react-router'
import { getPatientById, getPatients } from '../api/patients'
import { getQueues } from '../api/queues'
import { ApiError } from '../api/client'
import type { Patient, QueueTicket } from '../types/queue'

export type PatientsLoaderResult = {
  patients: Patient[]
  queues: QueueTicket[]
  errorMessage: string | null
}

export async function patientsLoader({ request }: LoaderFunctionArgs): Promise<PatientsLoaderResult> {
  try {
    const [patients, queues] = await Promise.all([
      getPatients(request.signal),
      getQueues(request.signal),
    ])
    return { patients, queues, errorMessage: null }
  } catch {
    return {
      patients: [],
      queues: [],
      errorMessage: 'ไม่สามารถโหลดข้อมูลผู้ป่วยได้ กรุณาลองใหม่อีกครั้ง',
    }
  }
}

export type PatientDetailLoaderResult = {
  patient: Patient | null
  queues: QueueTicket[]
  errorMessage: string | null
}

export async function patientDetailLoader({ params, request }: LoaderFunctionArgs): Promise<PatientDetailLoaderResult> {
  const patientId = params.patientId
  if (!patientId) return { patient: null, queues: [], errorMessage: 'ไม่พบรหัสผู้ป่วย' }

  try {
    const [patient, queues] = await Promise.all([
      getPatientById(patientId, request.signal),
      getQueues(request.signal),
    ])
    return {
      patient,
      queues: queues.filter((queue) => queue.patientId === patientId),
      errorMessage: null,
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { patient: null, queues: [], errorMessage: null }
    }

    return { patient: null, queues: [], errorMessage: 'ไม่สามารถโหลดข้อมูลผู้ป่วยได้' }
  }
}

export async function patientEditLoader({ params, request }: LoaderFunctionArgs): Promise<{ patient: Patient | null; errorMessage: string | null }> {
  const patientId = params.patientId
  if (!patientId) return { patient: null, errorMessage: 'ไม่พบรหัสผู้ป่วย' }

  try {
    const patients = await getPatients(request.signal)
    return {
      patient: patients.find((patient) => patient.id === patientId) ?? null,
      errorMessage: null,
    }
  } catch {
    return { patient: null, errorMessage: 'ไม่สามารถโหลดข้อมูลผู้ป่วยได้' }
  }
}
