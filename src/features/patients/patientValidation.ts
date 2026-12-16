import type { Patient } from '../../types/queue'

export type PatientDetails = Pick<Patient, 'patientName' | 'phone'>
export type PatientDetailsErrors = Partial<Record<keyof PatientDetails, string>>

export function validatePatientDetails(values: PatientDetails): PatientDetailsErrors {
  const errors: PatientDetailsErrors = {}
  const patientName = values.patientName.trim()

  if (patientName.length < 2) {
    errors.patientName = 'กรุณาระบุชื่อผู้ป่วยอย่างน้อย 2 ตัวอักษร'
  } else if (patientName.length > 100) {
    errors.patientName = 'ชื่อผู้ป่วยต้องไม่เกิน 100 ตัวอักษร'
  }

  if (!/^0\d{8,9}$/.test(values.phone)) {
    errors.phone = 'กรุณากรอกเบอร์โทร 9-10 หลัก ขึ้นต้นด้วย 0'
  }

  return errors
}

export function isPhoneInUse(
  patients: Pick<Patient, 'id' | 'phone'>[],
  phone: string,
  excludedPatientId?: string,
): boolean {
  return patients.some(
    (patient) => patient.phone === phone && patient.id !== excludedPatientId,
  )
}

export function withPatientPhoneLock<T>(
  phone: string,
  operation: () => Promise<T>,
): Promise<T> {
  return navigator.locks
    ? navigator.locks.request(`medqueue:patient-phone:${phone}`, operation)
    : operation()
}
