
import { useState } from "react";
import restaurants from "../data/restaurants";
import { Link } from "react-router-dom";
import "./Restaurants.css";

function Restaurants() {

  // Store the search text
  const [search, setSearch] = useState("");

  // Store the selected category
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Available food categories
  const categories = [
    "All",
    "Biryani",
    "Pizza",
    "Burgers",
    "South Indian"
  ];

  // Filter restaurants based on search and category
  const filteredRestaurants = restaurants.filter((restaurant) => {

    const matchesSearch =
      restaurant.name.toLowerCase().includes(search.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      restaurant.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="restaurants-page">

      <div className="restaurant-header">
        <h1>Discover Restaurants</h1>
        <p>Explore delicious food from your favourite restaurants.</p>
      </div>

      {/* Search Bar */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Search restaurants or cuisines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category Filters */}
      <div className="category-container">
        {categories.map((category) => (
          <button
            key={category}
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

      {/* Restaurant Cards */}
      <div className="restaurant-grid">

        {filteredRestaurants.length > 0 ? (

          filteredRestaurants.map((restaurant) => (

            <Link
              to={`/restaurants/${restaurant.id}`}
              className="restaurant-card-link"
              key={restaurant.id}
>
              <img
                src={restaurant.image}
                alt={restaurant.name}
              />

              <div className="restaurant-info">

                <h3>{restaurant.name}</h3>

                <p className="cuisine">
                  {restaurant.cuisine}
                </p>

                <div className="restaurant-details">
                  <span className="rating">
                    ★ {restaurant.rating}
                  </span>

                  <span>{restaurant.deliveryTime}</span>
                </div>

                <p className="price">
                  {restaurant.price}
                </p>

              </div>
            </Link>

          ))

        ) : (

          <p className="no-results">
            No restaurants found. Try another search.
          </p>

        )}

      </div>

    </div>
  );
}

export default Restaurants;
