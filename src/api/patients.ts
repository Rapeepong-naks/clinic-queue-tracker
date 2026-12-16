import { request } from './client'
import type { Patient, PatientChanges } from '../types/queue'

export function getPatients(signal?: AbortSignal): Promise<Patient[]> {
  return request<Patient[]>('/patients', { signal })
}

export function getPatientById(
  id: string,
  signal?: AbortSignal,
): Promise<Patient> {
  return request<Patient>(`/patients/${encodeURIComponent(id)}`, { signal })
}

export function createPatient(
  patient: Patient,
  signal?: AbortSignal,
): Promise<Patient> {
  return request<Patient>('/patients', {
    method: 'POST',
    body: JSON.stringify(patient),
    signal,
  })
}

export function updatePatient(
  id: string,
  changes: PatientChanges,
  signal?: AbortSignal,
): Promise<Patient> {
  return request<Patient>(`/patients/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
    signal,
  })
}

export async function deletePatient(
  id: string,
  signal?: AbortSignal,
): Promise<void> {
  await request<void>(`/patients/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    signal,
  })
}
