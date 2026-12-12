export const CLINIC_DEPARTMENTS = ['ทั่วไป'] as const

export const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
] as const

export type TimeSlot = (typeof TIME_SLOTS)[number]