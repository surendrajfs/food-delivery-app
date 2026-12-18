
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation, Link } from "react-router-dom";
import api from "../services/api";
import "./Auth.css";

function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setMessage("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: cleanEmail,
        password,
      });

      const userData = {
        userId: response.data.userId,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role,
      };

      login(response.data.token, userData);

      navigate(location.state?.from?.pathname || "/", {
        replace: true,
      });
    } catch (error) {
      const data = error.response?.data;

      setMessage(
        typeof data === "string"
          ? data
          : data?.message ||
              "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-container">
      <section className="auth-layout auth-login-layout">
        <div className="auth-visual auth-login-visual">
          <div className="auth-brand">
            Foodie<span>Express</span>
          </div>

          <div className="auth-visual-content">
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h2>Your favourite meals are just a login away.</h2>
            <p>
              Discover delicious food and enjoy every bite.
            </p>
            <div className="auth-food-decoration" aria-hidden="true">
              🍽️
            </div>
          </div>
        </div>

        <div className="auth-card auth-login-card">
          <span className="auth-form-tag">YOUR FOOD JOURNEY</span>

          <h1>Welcome Back!</h1>

          <p className="auth-subtitle">
            Login to your FoodieExpress account
          </p>

          <form className="auth-form" onSubmit={handleLogin}>
            <div>
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMessage("");
                }}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setMessage("");
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            <button
              className="auth-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login to Account"}
            </button>
          </form>

          {message && (
            <p className="auth-message" role="alert">
              {message}
            </p>
          )}

          <p className="auth-footer">
            New to FoodieExpress?{" "}
            <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
