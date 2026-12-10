import { createBrowserRouter } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { BookingPage } from '../pages/BookingPage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { StaffBoardPage } from '../pages/StaffBoardPage'
import { TicketPage } from '../pages/TicketPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'book', element: <BookingPage /> },
      { path: 'queue/:ticketId', element: <TicketPage /> },
      { path: 'clinic/board', element: <StaffBoardPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
