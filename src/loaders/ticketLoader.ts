import type { LoaderFunctionArgs } from 'react-router'
import { getQueueById } from '../api/queues'
import { ApiError } from '../api/client'

export type TicketLoaderResult = {
  ticket: Awaited<ReturnType<typeof getQueueById>> | null
  notFound: boolean
  errorMessage: string | null
}

export async function ticketLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<TicketLoaderResult> {
  const ticketId = params.ticketId?.trim()

  if (!ticketId) {
    return {
      ticket: null,
      notFound: true,
      errorMessage: null,
    }
  }

  try {
    const ticket = await getQueueById(ticketId, request.signal)
    return {
      ticket,
      notFound: false,
      errorMessage: null,
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return {
        ticket: null,
        notFound: true,
        errorMessage: null,
      }
    }

    return {
      ticket: null,
      notFound: false,
      errorMessage: 'ไม่สามารถโหลดข้อมูลตั๋วคิวได้ กรุณาลองใหม่อีกครั้ง',
    }
  }
}