import { Navigate } from "react-router-dom";

export function CheckUser({ children }) {
  const user = localStorage.getItem("userData");

  if (user) return <Navigate to="/platform" />;

  return <>{children} </>;
}
