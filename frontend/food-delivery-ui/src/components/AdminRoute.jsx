
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminRoute({ children }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (user?.role?.toUpperCase() !== "ADMIN") {
    const role = user?.role?.toUpperCase();

    return (
      <Navigate
        to={role === "RESTAURANT_OWNER" ? "/owner/dashboard" : "/"}
        replace
      />
    );
  }

  return children;
}

export default AdminRoute;
