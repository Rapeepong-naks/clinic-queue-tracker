import type { LoaderFunctionArgs } from 'react-router'
import { getQueues } from '../api/queues'

export async function bookingLoader({ request }: LoaderFunctionArgs) {
  const queues = await getQueues(request.signal)
  return { queues }
}