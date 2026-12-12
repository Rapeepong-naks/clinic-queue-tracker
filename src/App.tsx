import { RouterProvider } from "react-router";
import { router } from "./app/router";
import { RoleProvider } from "./context/RoleContext";

function App() {
  return (
    <RoleProvider>
      <RouterProvider router={router} />
    </RoleProvider>
  );
}

export default App;
