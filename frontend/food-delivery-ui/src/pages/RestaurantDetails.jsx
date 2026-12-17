
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import "./RestaurantDetails.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80";

function RestaurantDetails() {
  const { id } = useParams();

  const [restaurant, setRestaurant] = useState(null);
  const [foodItems, setFoodItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuError, setMenuError] = useState("");

  const { addToCart, cartItems } = useCart();

  useEffect(() => {
    let isMounted = true;

    const fetchRestaurantDetails = async () => {
      setLoading(true);
      setError("");
      setMenuError("");

      try {
        const response = await api.get(`/restaurants/${id}`);

        const data =
          response.data?.restaurant ??
          response.data?.data ??
          response.data;

        if (isMounted) {
          setRestaurant(data);
        }
      } catch (err) {
        console.error("Restaurant API Error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load restaurant details."
          );
        }
      }

      try {
        const response = await api.get(
          `/food-items/restaurant/${id}`
        );

        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.foodItems ??
            response.data?.content ??
            response.data?.data ??
            [];

        if (!Array.isArray(data)) {
          throw new Error("Invalid food items response.");
        }

        if (isMounted) {
          setFoodItems(data);
        }
      } catch (err) {
        console.error("Food Items API Error:", err);

        if (isMounted) {
          setMenuError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load food items."
          );
        }
      }

      if (isMounted) {
        setLoading(false);
      }
    };

    fetchRestaurantDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="restaurant-state">
        <div className="loading-spinner" />
        <h2>Preparing something delicious...</h2>
        <p>Loading restaurant details and menu.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="restaurant-state restaurant-state-error">
        <h2>Unable to load restaurant</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="restaurant-state">
        <h2>Restaurant not found!</h2>
        <p>Please go back and explore other restaurants.</p>
      </div>
    );
  }

  const availableFoods = foodItems.filter(
    (food) => food.available !== false && food.available !== 0
  );

  const categories = [
    "All",
    ...new Set(
      availableFoods.map((food) => food.category).filter(Boolean)
    ),
  ];

  const filteredFoods = availableFoods.filter((food) => {
    return (
      selectedCategory === "All" ||
      food.category === selectedCategory
    );
  });

  const getFoodImage = (food) => {
    return food.imageUrl || food.image || FALLBACK_IMAGE;
  };

  const restaurantImage =
    restaurant.imageUrl || restaurant.image || FALLBACK_IMAGE;

  return (
    <main className="restaurant-details-page">
      {/* Restaurant Banner */}
      <section className="details-header">
        <div className="details-header-content">
          <span className="restaurant-label">
            <span className="restaurant-label-dot" />
            RESTAURANT
          </span>

          <h1>{restaurant.name}</h1>

          <p className="restaurant-cuisine">
            {restaurant.cuisine || "Delicious food, made fresh"}
          </p>

          <div className="details-meta">
            {restaurant.rating != null && (
              <span className="details-meta-item rating">
                <span>★</span> {restaurant.rating}
              </span>
            )}

            {restaurant.deliveryTime && (
              <span className="details-meta-item">
                <span>◷</span> {restaurant.deliveryTime}
              </span>
            )}

            {restaurant.price && (
              <span className="details-meta-item">
                {restaurant.price}
              </span>
            )}
          </div>
        </div>

        <div className="details-image-wrapper">
          <img
            src={restaurantImage}
            alt={restaurant.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
          <span className="details-image-tag">
            Freshly prepared
          </span>
        </div>
      </section>

      {/* Menu Section */}
      <section className="restaurant-menu-section">
        <div className="menu-heading">
          <div>
            <span className="section-eyebrow">MADE WITH LOVE</span>
            <h2>Explore Our Menu<span>.</span></h2>
            <p>Choose your favourites and enjoy every bite.</p>
          </div>

          <div className="menu-count">
            {availableFoods.length} items
          </div>
        </div>

        {/* Food Categories */}
        {categories.length > 1 && (
          <div className="category-container">
            {categories.map((category) => (
              <button
                type="button"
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
        )}

        {menuError && (
          <div className="error-message">
            Menu: {menuError}
          </div>
        )}

        {/* Food Cards */}
        <div className="food-grid">
          {filteredFoods.length === 0 ? (
            <div className="empty-menu">
              <span>🍽️</span>
              <h3>No food items available</h3>
              <p>Try another category or check back later.</p>
            </div>
          ) : (
            filteredFoods.map((food) => {
              const cartItem = cartItems.find(
                (item) => item.id === food.id
              );

              const foodImage = getFoodImage(food);

              return (
                <article className="food-card" key={food.id}>
                  <div className="food-image-wrapper">
                    <img
                      src={foodImage}
                      alt={food.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />

                    {food.category && (
                      <span className="food-category-tag">
                        {food.category}
                      </span>
                    )}
                  </div>

                  <div className="food-info">
                    <h3>{food.name}</h3>

                    <p className="food-description">
                      {food.description ||
                        "Freshly prepared with quality ingredients."}
                    </p>

                    <div className="food-bottom">
                      <div className="food-price">
                        <span>PRICE</span>
                        <strong>₹{food.price}</strong>
                      </div>

                      <button
                        type="button"
                        className={`add-cart-btn ${
                          cartItem ? "added" : ""
                        }`}
                        onClick={() =>
                          addToCart({
                            ...food,
                            image:
                              food.image ||
                              food.imageUrl ||
                              FALLBACK_IMAGE,
                          })
                        }
                      >
                        {cartItem
                          ? `Added (${cartItem.quantity})`
                          : "ADD +"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}

export default RestaurantDetails;
