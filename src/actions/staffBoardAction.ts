import type { ActionFunctionArgs } from 'react-router'
import { ApiError } from '../api/client'
import { getQueueById, updateQueue } from '../api/queues'
import {
  buildStatusUpdateChanges,
  canTransitionStatus,
} from '../features/staff/queueTransitions'
import type { QueueStatus } from '../types/queue'

export type StaffBoardActionData = {
  ok?: boolean
  error?: string
}

const VALID_STATUSES: readonly QueueStatus[] = [
  'BOOKED',
  'CHECKED_IN',
  'WAITING_DOCTOR',
  'IN_CONSULTATION',
  'COMPLETED',
  'CANCELLED',
]

function isQueueStatus(value: string): value is QueueStatus {
  return VALID_STATUSES.includes(value as QueueStatus)
}

export async function staffBoardAction({
  request,
}: ActionFunctionArgs): Promise<StaffBoardActionData> {
  const formData = await request.formData()
  const ticketId = String(formData.get('ticketId') ?? '').trim()
  const rawNextStatus = String(formData.get('nextStatus') ?? '').trim()

  if (!ticketId || !isQueueStatus(rawNextStatus)) {
    return { error: 'ข้อมูลการเปลี่ยนสถานะไม่ถูกต้อง' }
  }

  try {
    const latestTicket = await getQueueById(ticketId, request.signal)

    if (!canTransitionStatus(latestTicket.status, rawNextStatus)) {
      return {
        error: 'ไม่สามารถเปลี่ยนสถานะคิวนี้ได้ เนื่องจากสถานะไม่ถูกต้องหรือถูกเปลี่ยนไปแล้ว',
      }
    }

    await updateQueue(
      ticketId,
      buildStatusUpdateChanges(rawNextStatus),
      request.signal,
    )

    return { ok: true }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { error: 'ไม่พบตั๋วคิวนี้ในระบบ' }
    }

    return {
      error: 'ไม่สามารถอัปเดตสถานะคิวได้ กรุณาลองใหม่อีกครั้ง',
    }
  }
}