import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function DeliveryPartnerRoute({ children }) {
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

  if (user?.role?.toUpperCase() !== "DELIVERY_PARTNER") {
    const role = user?.role?.toUpperCase();

    let destination = "/";

    if (role === "ADMIN") {
      destination = "/admin/dashboard";
    } else if (role === "RESTAURANT_OWNER") {
      destination = "/owner/dashboard";
    }

    return <Navigate to={destination} replace />;
  }

  return children;
}

export default DeliveryPartnerRoute;