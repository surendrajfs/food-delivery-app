
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./OwnerDashboard.css";

function OwnerDashboard() {
  const { user } = useAuth();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/restaurants/owner/mine");
        setRestaurants(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your restaurants. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  const ownerName = user?.name || "Restaurant Owner";

  return (
    <main className="owner-dashboard">
      <section className="owner-welcome">
        <div>
          <span className="owner-eyebrow">OWNER WORKSPACE</span>
          <h1>Welcome back, {ownerName}!</h1>
          <p>
            Manage your restaurants and keep your FoodieExpress
            business running smoothly.
          </p>
        </div>

        <div className="owner-welcome-icon" aria-hidden="true">
          🏪
        </div>
      </section>

      <section className="owner-stats">
        <div className="owner-stat-card">
          <div className="owner-stat-icon">🏪</div>
          <div>
            <p>My Restaurants</p>
            <h2>{loading ? "..." : restaurants.length}</h2>
          </div>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-icon">🍽️</div>
          <div>
            <p>Restaurant Management</p>
            <h2>Available</h2>
          </div>
        </div>
      </section>

      <section className="owner-restaurants-section">
        <div className="owner-section-heading">
          <div>
            <span className="owner-eyebrow">YOUR BUSINESS</span>
            <h2>My Restaurants</h2>
            <p>Restaurants assigned to your owner account.</p>
          </div>

          <span className="owner-count">
            {restaurants.length}{" "}
            {restaurants.length === 1 ? "Restaurant" : "Restaurants"}
          </span>
        </div>

        {loading && (
          <div className="owner-state">
            <div className="owner-loader"></div>
            <p>Loading your restaurants...</p>
          </div>
        )}

        {!loading && error && (
          <div className="owner-state owner-error">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && restaurants.length === 0 && (
          <div className="owner-state">
            <div className="owner-empty-icon">🏪</div>
            <h3>No restaurants assigned yet</h3>
            <p>
              Contact your administrator to get a restaurant
              assigned to your account.
            </p>
          </div>
        )}

        {!loading && !error && restaurants.length > 0 && (
          <div className="owner-restaurant-grid">
            {restaurants.map((restaurant) => (
              <article
                className="owner-restaurant-card"
                key={restaurant.id}
              >
                <div className="owner-restaurant-image">
                  {restaurant.image ? (
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="owner-image-placeholder">
                      🍽️
                    </div>
                  )}

                  <span className="owner-status">
                    Assigned to you
                  </span>
                </div>

                <div className="owner-restaurant-content">
                  <div className="owner-restaurant-title">
                    <h3>{restaurant.name}</h3>
                    <span className="owner-rating">
                      ★ {restaurant.rating ?? "N/A"}
                    </span>
                  </div>

                  <p className="owner-cuisine">
                    {restaurant.cuisine || "Cuisine not specified"}
                  </p>

                  <div className="owner-restaurant-details">
                    <span>
                      <strong>Category</strong>
                      {restaurant.category || "N/A"}
                    </span>

                    <span>
                      <strong>Delivery Time</strong>
                      {restaurant.deliveryTime || "N/A"}
                    </span>

                    <span>
                      <strong>Price</strong>
                      {restaurant.price || "N/A"}
                    </span>
                  </div>

                  <Link
                    to={`/restaurants/${restaurant.id}`}
                    className="owner-view-button"
                  >
                    View Restaurant
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default OwnerDashboard;
