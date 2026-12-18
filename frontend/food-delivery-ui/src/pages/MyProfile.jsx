
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./MyProfile.css";

function MyProfile() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/users/me");
      setProfile(response.data);
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "string"
          ? data
          : data?.message || "Failed to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const name = profile.name.trim();
    const email = profile.email.trim().toLowerCase();
    const phone = (profile.phone || "").trim();

    if (name.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSaving(true);

    try {
      const response = await api.put("/users/me", {
        name,
        email,
        phone,
      });

      const data = response.data;

      updateUser(data.token, {
        userId: data.userId,
        name: data.name,
        email: data.email,
        role: data.role,
      });

      setProfile((previous) => ({
        ...previous,
        name: data.name,
        email: data.email,
        phone,
        role: data.role,
      }));

      setMessage("Your profile has been updated successfully!");
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "string"
          ? data
          : data?.message || "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="profile-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (error && !profile.email) {
    return (
      <div className="profile-container">
        <div className="profile-error-card">
          <h2>Unable to load profile</h2>
          <p className="error-message" role="alert">{error}</p>
          <button type="button" onClick={fetchProfile}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const initials = profile.name
    ? profile.name.trim().charAt(0).toUpperCase()
    : "U";

  return (
    <div className="profile-container">
      <div className="profile-layout">
        <div className="profile-header">
          <div className="profile-avatar">{initials}</div>

          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>

          <span className="profile-role">
            {profile.role || "USER"}
          </span>
        </div>

        <div className="profile-card">
          <div className="profile-card-heading">
            <h2>Personal Information</h2>
            <p>Keep your account details up to date.</p>
          </div>

          {message && (
            <p className="success-message" role="status">
              {message}
            </p>
          )}

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="profile-form-group">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-phone">Mobile Number</label>
              <input
                id="profile-phone"
                type="tel"
                name="phone"
                value={profile.phone || ""}
                onChange={handleChange}
                maxLength={10}
                placeholder="Enter 10-digit mobile number"
              />
              <small>Use a valid Indian mobile number.</small>
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-role">Account Role</label>
              <input
                id="profile-role"
                type="text"
                value={profile.role}
                readOnly
              />
              <small>Your account role cannot be changed here.</small>
            </div>

            <button
              type="submit"
              className="profile-submit-btn"
              disabled={saving}
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
