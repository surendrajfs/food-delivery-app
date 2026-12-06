
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/">Foodie<span>Express</span></Link>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/restaurants">Restaurants</Link>
        <Link to="/login">Login</Link>
        <Link to="/register" className="register-btn">
          Sign Up
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
