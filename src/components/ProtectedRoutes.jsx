import { Navigate } from "react-router-dom";

export function ProtectedRoutes({ children }) {
  const user = localStorage.getItem("userData");
  if (!user) return <Navigate to="/signin" />;
  return <>{children} </>;
}
