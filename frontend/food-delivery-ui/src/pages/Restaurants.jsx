
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Restaurants.css";

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = [
    "All",
    "Biryani",
    "Pizza",
    "Burgers",
    "South Indian"
  ];

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/restaurants");
      setRestaurants(response.data);
    } catch (err) {
      console.error("Restaurant API Error:", err);
      setError("Unable to load restaurants. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const name = String(restaurant.name || "").toLowerCase();
    const cuisine = String(restaurant.cuisine || "").toLowerCase();

    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      cuisine.includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      restaurant.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="restaurants-page">

      <section className="restaurant-hero">
        <span className="restaurant-eyebrow">
          DISCOVER YOUR NEXT FAVOURITE
        </span>

        <h1>
          Explore <span>Restaurants</span>
        </h1>

        <p>
          From delicious biryanis to your favourite comfort food,
          discover something amazing today.
        </p>
      </section>

      <section className="restaurant-discovery">

        <div className="restaurant-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search restaurants or cuisines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search restaurants or cuisines"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="restaurant-category-heading">
          <h2>Explore by category</h2>
          <span>{restaurants.length} restaurants available</span>
        </div>

        <div className="category-container">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

      </section>

      <section className="restaurant-results">

        <div className="restaurant-results-heading">
          <div>
            <h2>Popular Restaurants</h2>
            <p>Choose your restaurant and enjoy a delicious meal.</p>
          </div>

          {!loading && !error && (
            <span className="restaurant-result-count">
              {filteredRestaurants.length} results
            </span>
          )}
        </div>

        {loading && (
          <p className="no-results">Loading restaurants...</p>
        )}

        {!loading && error && (
          <div className="restaurant-error">
            <p>{error}</p>
            <button type="button" onClick={fetchRestaurants}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="restaurant-grid">
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((restaurant) => (
                <Link
                  to={`/restaurants/${restaurant.id}`}
                  className="restaurant-card-link"
                  key={restaurant.id}
                >
                  <div className="restaurant-image-wrapper">
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                      loading="lazy"
                    />

                    {restaurant.rating && (
                      <span className="restaurant-rating">
                        ★ {restaurant.rating}
                      </span>
                    )}
                  </div>

                  <div className="restaurant-info">
                    <h3>{restaurant.name}</h3>

                    <p className="cuisine">
                      {restaurant.cuisine}
                    </p>

                    <div className="restaurant-details">
                      <span>🕒 {restaurant.deliveryTime}</span>
                      <span className="restaurant-price">
                        {restaurant.price}
                      </span>
                    </div>

                    <div className="restaurant-card-footer">
                      <span>Explore menu</span>
                      <span>→</span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <p className="no-results">
                No restaurants found. Try another search or category.
              </p>
            )}
          </div>
        )}

      </section>

    </div>
  );
}

export default Restaurants;
