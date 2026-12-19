
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./MyRestaurants.css";

function MyRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRestaurants = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/restaurants/owner/mine");
      setRestaurants(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "string"
          ? data
          : data?.message ||
              data?.error ||
              "Failed to load your restaurants."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  return (
    <main className="my-restaurants-page">
      <header className="my-restaurants-header">
        <div>
          <span className="my-restaurants-eyebrow">
            RESTAURANT OWNER WORKSPACE
          </span>
          <h1>My Restaurants</h1>
          <p>
            View and manage the restaurants assigned to your account.
          </p>
        </div>

        <div className="my-restaurants-count">
          <span>Assigned Restaurants</span>
          <strong>{loading ? "..." : restaurants.length}</strong>
        </div>
      </header>

      <section className="my-restaurants-section">
        <div className="my-restaurants-section-heading">
          <div>
            <h2>Your Restaurant List</h2>
            <p>Only restaurants assigned to you are displayed here.</p>
          </div>

          <button
            type="button"
            className="my-restaurants-refresh"
            onClick={loadRestaurants}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {loading && (
          <div className="my-restaurants-state">
            <div className="my-restaurants-spinner" />
            <p>Loading your restaurants...</p>
          </div>
        )}

        {!loading && error && (
          <div className="my-restaurants-state my-restaurants-error">
            <h3>Unable to load restaurants</h3>
            <p>{error}</p>
            <button type="button" onClick={loadRestaurants}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && restaurants.length === 0 && (
          <div className="my-restaurants-state">
            <span className="my-restaurants-empty-icon">🏪</span>
            <h3>No restaurants assigned</h3>
            <p>
              Please contact your administrator to get a restaurant
              assigned to your account.
            </p>
          </div>
        )}

        {!loading && !error && restaurants.length > 0 && (
          <div className="my-restaurants-grid">
            {restaurants.map((restaurant) => (
              <article
                className="my-restaurant-card"
                key={restaurant.id}
              >
                <div className="my-restaurant-image">
                  {restaurant.image ? (
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="my-restaurant-placeholder">
                      🍽️
                    </div>
                  )}

                  <span className="my-restaurant-assigned">
                    Assigned to you
                  </span>
                </div>

                <div className="my-restaurant-body">
                  <div className="my-restaurant-title">
                    <h3>{restaurant.name}</h3>
                    <span className="my-restaurant-rating">
                      ★ {Number(restaurant.rating ?? 0).toFixed(1)}
                    </span>
                  </div>

                  <p className="my-restaurant-cuisine">
                    {restaurant.cuisine || "Cuisine not specified"}
                  </p>

                  <div className="my-restaurant-details">
                    <div>
                      <span>Category</span>
                      <strong>{restaurant.category || "N/A"}</strong>
                    </div>

                    <div>
                      <span>Delivery Time</span>
                      <strong>{restaurant.deliveryTime || "N/A"}</strong>
                    </div>

                    <div>
                      <span>Price Range</span>
                      <strong>{restaurant.price || "N/A"}</strong>
                    </div>

                    <div>
                      <span>Restaurant ID</span>
                      <strong>#{restaurant.id}</strong>
                    </div>
                  </div>

                  <Link
                    to={`/restaurants/${restaurant.id}`}
                    className="my-restaurant-view"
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

export default MyRestaurants;
