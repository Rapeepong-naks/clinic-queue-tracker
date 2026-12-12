import type { ActionFunctionArgs } from 'react-router'
import { getQueueById, updateQueue } from '../api/queues'
import { ApiError } from '../api/client'
import {
  buildCancelledQueueChanges,
  canCancelTicket,
} from '../features/ticket/ticketCancellation'

export type TicketCancelActionData = {
  ok?: boolean
  error?: string
}

export async function ticketCancelAction({
  params,
  request,
}: ActionFunctionArgs): Promise<TicketCancelActionData> {
  const ticketId = params.ticketId?.trim()

  if (!ticketId) {
    return { error: 'ไม่พบรหัสตั๋วคิวที่ต้องการยกเลิก' }
  }

  try {
    // ดึงข้อมูลล่าสุดก่อนอัปเดต เพื่อกันกรณีสถานะถูกเปลี่ยนไปแล้ว
    const latestTicket = await getQueueById(ticketId, request.signal)

    if (!canCancelTicket(latestTicket.status)) {
      return {
        error: 'ไม่สามารถยกเลิกคิวได้ เนื่องจากคิวไม่ได้อยู่ในสถานะจองแล้ว',
      }
    }

    await updateQueue(
      ticketId,
      buildCancelledQueueChanges(new Date().toISOString()),
      request.signal,
    )

    return { ok: true }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { error: 'ไม่พบตั๋วคิวนี้ในระบบ' }
    }

    return {
      error: 'ไม่สามารถยกเลิกการจองได้ กรุณาลองใหม่อีกครั้ง',
    }
  }
}