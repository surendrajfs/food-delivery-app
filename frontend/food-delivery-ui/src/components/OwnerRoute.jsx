
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function OwnerRoute({ children }) {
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

  if (user?.role?.toUpperCase() !== "RESTAURANT_OWNER") {
    const role = user?.role?.toUpperCase();

    return (
      <Navigate
        to={role === "ADMIN" ? "/admin/dashboard" : "/"}
        replace
      />
    );
  }

  return children;
}

export default OwnerRoute;
