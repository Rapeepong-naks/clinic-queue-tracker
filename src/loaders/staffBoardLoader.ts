import type { LoaderFunctionArgs } from 'react-router'
import { getQueues } from '../api/queues'
import type { QueueTicket } from '../types/queue'

export type StaffBoardLoaderResult = {
  queues: QueueTicket[]
  errorMessage: string | null
}

export async function staffBoardLoader({
  request,
}: LoaderFunctionArgs): Promise<StaffBoardLoaderResult> {
  try {
    const queues = await getQueues(request.signal)
    return { queues, errorMessage: null }
  } catch {
    return {
      queues: [],
      errorMessage: 'ไม่สามารถโหลดรายการคิวได้ กรุณาลองใหม่อีกครั้ง',
    }
  }
}