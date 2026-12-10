import { useParams } from 'react-router'

export function TicketPage() {
  const { ticketId } = useParams()

  return <h1 className="text-3xl font-bold">หมายเลขคิว: {ticketId}</h1>
}
