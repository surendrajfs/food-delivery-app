
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      setError("");
      const response = await api.get("/admin/dashboard");
      setStats(response.data);
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError("Unable to load dashboard statistics. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const cards = [
    {
      title: "Total Restaurants",
      value: stats?.totalRestaurants ?? 0,
      icon: "🏪",
      description: "Restaurants on the platform",
    },
    {
      title: "Total Food Items",
      value: stats?.totalFoodItems ?? 0,
      icon: "🍽️",
      description: "Available menu items",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: "📦",
      description: "Orders placed by customers",
    },
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: "👥",
      description: "Registered platform users",
    },
  ];

  const quickLinks = [
    {
      title: "Manage Restaurants",
      description: "Add, update and manage restaurants.",
      icon: "🏪",
      path: "/admin/restaurants",
    },
    {
      title: "Manage Food Items",
      description: "Manage menus and food availability.",
      icon: "🍔",
      path: "/admin/food-items",
    },
    {
      title: "Manage Orders",
      description: "Review customer orders and assign delivery partners.",
      icon: "📦",
      path: "/admin/orders",
    },
    {
      title: "View Restaurants",
      description: "Explore the customer restaurant listing.",
      icon: "🔎",
      path: "/restaurants",
    },
    {
      title: "My Orders",
      description: "View orders associated with your account.",
      icon: "📋",
      path: "/my-orders",
    },
  ];

  if (loading) {
    return (
      <main className="admin-dashboard-state">
        <div className="admin-dashboard-spinner" />
        <p>Loading your dashboard...</p>
      </main>
    );
  }

  if (error && !stats) {
    return (
      <main className="admin-dashboard-state">
        <div className="dashboard-state-icon">!</div>
        <h2>Dashboard unavailable</h2>
        <p role="alert">{error}</p>
        <button
          className="dashboard-refresh"
          onClick={() => fetchDashboard()}
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="admin-dashboard">
      <section className="dashboard-header">
        <div className="dashboard-heading">
          <span className="dashboard-eyebrow">FOODIEEXPRESS ADMIN</span>
          <h1>Admin Dashboard</h1>
          <p>
            Welcome back! Here's an overview of your food delivery platform.
          </p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={() => fetchDashboard(true)}
          disabled={refreshing}
        >
          <span className={refreshing ? "refresh-icon spinning" : "refresh-icon"}>
            ↻
          </span>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </section>

      {error && (
        <div className="dashboard-inline-error" role="alert">
          {error}
        </div>
      )}

      <section className="dashboard-overview">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">AT A GLANCE</span>
            <h2>Platform Overview</h2>
          </div>
        </div>

        <div className="dashboard-cards">
          {cards.map((card, index) => (
            <article className="dashboard-card" key={card.title}>
              <div className={`dashboard-card-icon card-icon-${index}`}>
                <span>{card.icon}</span>
              </div>

              <div className="dashboard-card-content">
                <p className="dashboard-card-label">{card.title}</p>
                <h2>{card.value.toLocaleString("en-IN")}</h2>
                <span className="dashboard-card-description">
                  {card.description}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-quick-links">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">ADMIN TOOLS</span>
            <h2>Quick Access</h2>
            <p>Manage your platform from one place.</p>
          </div>
        </div>

        <div className="quick-link-list">
          {quickLinks.map((item) => (
            <Link
              to={item.path}
              className="quick-link-card"
              key={item.title}
            >
              <div className="quick-link-icon">{item.icon}</div>

              <div className="quick-link-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <span className="quick-link-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>FoodieExpress Administration</span>
        <span>Manage your food delivery platform with ease.</span>
      </footer>
    </main>
  );
}

export default AdminDashboard;
