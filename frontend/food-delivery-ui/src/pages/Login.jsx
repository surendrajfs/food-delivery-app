
import { useState } from "react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation, Link } from "react-router-dom";

import "./Auth.css";

function Login() {
  const location = useLocation();

  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const userData = {
        userId: response.data.userId,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role,
      };

      // Update global authentication state
      login(response.data.token, userData);

      setMessage("Login successful!");

      navigate(location.state?.from?.pathname || "/", {
  replace: true,
});
    } catch (error) {
      setMessage(
        error.response?.data || "Login failed. Please try again."
      );
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1>Welcome Back!</h1>

        <p className="auth-subtitle">
          Login to your FoodieExpress account
        </p>

        <form className="auth-form" onSubmit={handleLogin}>

          <div>
            <label>Email</label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button className="auth-button" type="submit">
            Login
          </button>

        </form>

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
