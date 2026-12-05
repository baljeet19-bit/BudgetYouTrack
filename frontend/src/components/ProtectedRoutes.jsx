import { useAuth } from "../context/AuthContext.jsx";
import { Navigate, Outlet } from "react-router";
export const ProtectedRoutes = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
