
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { cartItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const isAdmin = user?.role?.toUpperCase() === "ADMIN";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/">
          Foodie<span>Express</span>
        </Link>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>

        <Link to="/restaurants">Restaurants</Link>

        {isAuthenticated && !isAdmin && (
          <>
            <Link to="/cart" className="nav-link">
              🛒 Cart ({cartCount})
            </Link>

            <Link to="/profile">My Profile</Link>

            <Link to="/my-orders">My Orders</Link>
          </>
        )}

        {isAuthenticated && isAdmin && (
          <>
            <Link to="/admin/dashboard">
              Admin Dashboard
            </Link>

            <Link to="/admin/orders">
              Admin Orders
            </Link>
          </>
        )}

        {isAuthenticated ? (
          <>
            <span className="user-name">
              👤 {user.name || user.email}
            </span>

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>

            <Link to="/register" className="register-btn">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
