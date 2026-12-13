
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setError("");
      const response = await api.get("/admin/dashboard");
      setStats(response.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <h2 className="dashboard-message">Loading dashboard...</h2>;
  }

  if (error) {
    return (
      <div className="dashboard-message">
        <p>{error}</p>
        <button onClick={fetchDashboard}>Try Again</button>
      </div>
    );
  }

  const cards = [
    {
      title: "Total Restaurants",
      value: stats.totalRestaurants,
      icon: "🏪",
      color: "blue",
    },
    {
      title: "Total Food Items",
      value: stats.totalFoodItems,
      icon: "🍔",
      color: "green",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: "📦",
      color: "orange",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
      color: "purple",
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome to FoodieExpress administration.</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={fetchDashboard}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="dashboard-cards">
        {cards.map((card) => (
          <div
            className={`dashboard-card ${card.color}`}
            key={card.title}
          >
            <div className="dashboard-card-icon">{card.icon}</div>
            <div>
              <h2>{card.value}</h2>
              <p>{card.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-quick-links">
        <h2>Quick Access</h2>

        <div className="quick-link-list">
          <Link to="/restaurants">View Restaurants</Link>
          <Link to="/my-orders">My Orders</Link>
          <Link to="/admin/restaurants">Manage Restaurants</Link>
          <Link to="/admin/food-items">Manage Food Items</Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
