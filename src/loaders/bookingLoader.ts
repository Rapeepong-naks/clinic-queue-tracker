import type { LoaderFunctionArgs } from 'react-router'
import { getQueues } from '../api/queues'
import type { QueueTicket } from '../types/queue'

export type BookingLoaderResult = {
  queues: QueueTicket[]
  errorMessage: string | null
}

export async function bookingLoader({
  request,
}: LoaderFunctionArgs): Promise<BookingLoaderResult> {
  try {
    const queues = await getQueues(request.signal)
    return { queues, errorMessage: null }
  } catch {
    return {
      queues: [],
      errorMessage: 'ไม่สามารถโหลดข้อมูลช่วงเวลาได้ กรุณาลองใหม่อีกครั้ง',
    }
  }
}
