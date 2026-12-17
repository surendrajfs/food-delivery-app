
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { cartItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const isAdmin = user?.role?.toUpperCase() === "ADMIN";

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          Foodie<span>Express</span>
          <small>Fresh food, happy moments</small>
        </Link>

        <button
          className="navbar-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <div className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
          <Link to="/" onClick={closeMenu}>Home</Link>

          <Link to="/restaurants" onClick={closeMenu}>
            Restaurants
          </Link>

          {isAuthenticated && !isAdmin && (
            <>
              <Link to="/cart" onClick={closeMenu}>
                🛒 Cart <span className="navbar-cart-count">{cartCount}</span>
              </Link>

              <Link to="/profile" onClick={closeMenu}>My Profile</Link>

              <Link to="/my-orders" onClick={closeMenu}>My Orders</Link>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <Link to="/admin/dashboard" onClick={closeMenu}>
                Admin Dashboard
              </Link>

              <Link to="/admin/orders" onClick={closeMenu}>
                Admin Orders
              </Link>
            </>
          )}

          {isAuthenticated ? (
            <div className="navbar-user-area">
              <span className="navbar-user">
                👤 {user.name || user.email}
              </span>

              <button
                className="navbar-logout"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="navbar-auth">
              <Link to="/login" onClick={closeMenu}>Login</Link>

              <Link
                to="/register"
                className="navbar-register"
                onClick={closeMenu}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
