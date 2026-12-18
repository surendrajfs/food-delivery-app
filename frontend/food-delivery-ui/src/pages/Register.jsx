
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Auth.css";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setMessage("");
    setIsSuccess(false);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSuccess(false);

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (name.length < 2) {
      setMessage("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setMessage("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password: form.password,
        phone,
      });

      setMessage(
        typeof response.data === "string"
          ? response.data
          : response.data?.message || "Registration successful!"
      );

      setIsSuccess(true);

      setForm({
        name: "",
        email: "",
        password: "",
        phone: "",
      });
    } catch (error) {
      const data = error.response?.data;

      setMessage(
        typeof data === "string"
          ? data
          : data?.message ||
              "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-container">
      <section className="auth-layout auth-register-layout">
        <div className="auth-visual auth-register-visual">
          <div className="auth-brand">
            Foodie<span>Express</span>
          </div>

          <div className="auth-visual-content">
            <span className="auth-eyebrow">
              JOIN OUR FOOD COMMUNITY
            </span>

            <h2>Good food brings people together.</h2>

            <p>
              Create your account and discover your next favourite meal.
            </p>

            <div className="auth-food-decoration" aria-hidden="true">
              🥗
            </div>
          </div>
        </div>

        <div className="auth-card auth-register-card">
          <span className="auth-form-tag">GET STARTED</span>

          <h1>Create Account</h1>

          <p className="auth-subtitle">
            Join FoodieExpress and start exploring!
          </p>

          <form className="auth-form" onSubmit={handleRegister}>
            <div>
              <label htmlFor="register-name">Full Name</label>
              <input
                id="register-name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                autoComplete="name"
                required
              />
            </div>

            <div>
              <label htmlFor="register-email">Email Address</label>
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                name="password"
                type="password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>

            <div>
              <label htmlFor="register-phone">Phone Number</label>
              <input
                id="register-phone"
                name="phone"
                type="tel"
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                autoComplete="tel"
                required
              />
            </div>

            <button
              className="auth-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create My Account"}
            </button>
          </form>

          {message && (
            <p
              className={`auth-message ${isSuccess ? "success" : ""}`}
              role={isSuccess ? "status" : "alert"}
            >
              {message}
            </p>
          )}

          <p className="auth-footer">
            Already a member?{" "}
            <Link to="/login">Login to your account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
