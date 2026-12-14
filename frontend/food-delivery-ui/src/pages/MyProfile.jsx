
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
    try {
      const response = await api.get("/users/me");
      setProfile(response.data);
      setError("");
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
    setProfile({ ...profile, [e.target.name]: e.target.value });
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

      setMessage("Profile updated successfully!");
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
    return <p className="profile-loading">Loading profile...</p>;
  }

  if (error && !profile.email) {
    return (
      <div className="profile-container">
        <p className="error-message">{error}</p>
        <button onClick={fetchProfile}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>My Profile</h2>

        <p className="profile-subtitle">
          View and update your personal information.
        </p>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleChange}
            minLength={2}
            maxLength={100}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleChange}
            required
          />

          <label>Phone</label>
          <input
            type="tel"
            name="phone"
            value={profile.phone || ""}
            onChange={handleChange}
            maxLength={10}
          />

          <label>Role</label>
          <input type="text" value={profile.role} readOnly />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Update Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default MyProfile;
