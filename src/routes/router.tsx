import { createBrowserRouter } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { RequireRole } from '../components/layout/RequireRole'
import { bookingAction } from '../actions/bookingAction'
import { patientCreateAction, patientDeleteAction, patientEditAction } from '../actions/patientActions'
import { staffBoardAction } from '../actions/staffBoardAction'
import { ticketCancelAction } from '../actions/ticketCancelAction'
import { bookingLoader } from '../loaders/bookingLoader'
import { patientDetailLoader, patientEditLoader, patientsLoader } from '../loaders/patientsLoader'
import { staffBoardLoader } from '../loaders/staffBoardLoader'
import { ticketLoader } from '../loaders/ticketLoader'
import { BookingPage } from '../pages/BookingPage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PatientCreatePage } from '../pages/PatientCreatePage'
import { PatientDetailPage } from '../pages/PatientDetailPage'
import { PatientEditPage } from '../pages/PatientEditPage'
import { PatientsPage } from '../pages/PatientsPage'
import { RouteErrorPage } from '../pages/RouteErrorPage'
import { StaffBoardPage } from '../pages/StaffBoardPage'
import { TicketPage } from '../pages/TicketPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'book',
        element: <BookingPage />,
        loader: bookingLoader,
        action: bookingAction,
      },
      {
        path: 'queue/:ticketId',
        element: <TicketPage />,
        loader: ticketLoader,
        action: ticketCancelAction,
      },
      {
        element: <RequireRole allowedRole="STAFF" />,
        children: [
          {
            path: 'clinic/board',
            element: <StaffBoardPage />,
            loader: staffBoardLoader,
            action: staffBoardAction,
          },
          {
            path: 'clinic/patients',
            element: <PatientsPage />,
            loader: patientsLoader,
            action: patientDeleteAction,
          },
          {
            path: 'clinic/patients/new',
            element: <PatientCreatePage />,
            action: patientCreateAction,
          },
          {
            path: 'clinic/patients/:patientId',
            element: <PatientDetailPage />,
            loader: patientDetailLoader,
          },
          {
            path: 'clinic/patients/:patientId/edit',
            element: <PatientEditPage />,
            loader: patientEditLoader,
            action: patientEditAction,
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
