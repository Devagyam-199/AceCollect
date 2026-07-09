import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ProtectedRoute = ({ allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const home = user.role === "manager" ? "/manager/dashboard" : "/officer/dashboard";
    return <Navigate to={home} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
