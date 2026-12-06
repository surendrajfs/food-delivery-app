
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { cartItems } = useCart();

const cartCount = cartItems.reduce(
  (total, item) => total + item.quantity,
  0
);
  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/">Foodie<span>Express</span></Link>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/restaurants">Restaurants</Link>
        <Link to="/cart" className="nav-link">🛒 Cart ({cartCount})</Link>
        <Link to="/login">Login</Link>
        <Link to="/register" className="register-btn">
          Sign Up
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
