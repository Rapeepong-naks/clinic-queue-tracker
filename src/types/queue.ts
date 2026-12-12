export type QueueStatus =
  | 'BOOKED'
  | 'CHECKED_IN'
  | 'WAITING_DOCTOR'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'CANCELLED'

export interface QueueTicket {

  id: string
  ticketNumber: string
  patientName: string
  department: string
  appointmentDate: string
  timeSlot: string
  status: QueueStatus
  createdAt: string
  updatedAt: string
}

export type QueueTicketChanges = Partial<Omit<QueueTicket, "id">>;
