import { createBrowserRouter } from "react-router";
import { AppLayout } from "../components/layout/AppLayout";
import { BookingPage } from "../pages/BookingPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { StaffBoardPage } from "../pages/StaffBoardPage";
import { TicketPage } from "../pages/TicketPage";
import { RequireRole } from "../components/layout/RequireRole";
import { bookingLoader } from "../loaders/bookingLoader";
import { bookingAction } from "../actions/bookingAction";
import { ticketLoader } from "../loaders/ticketLoader";
import { ticketCancelAction } from "../actions/ticketCancelAction";
import { staffBoardLoader } from "../loaders/staffBoardLoader";
import { staffBoardAction } from "../actions/staffBoardAction";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: "book",
        element: <BookingPage />,
        loader: bookingLoader,
        action: bookingAction,
      },
      {
        path: "queue/:ticketId",
        element: <TicketPage />,
        loader: ticketLoader,
        action: ticketCancelAction,
      },
      {
        element: <RequireRole allowedRole="STAFF" />,
        children: [
          {
            path: "clinic/board",
            element: <StaffBoardPage />,
            loader: staffBoardLoader,
            action: staffBoardAction,
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
