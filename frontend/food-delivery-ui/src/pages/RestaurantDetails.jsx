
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

        console.log("Restaurant API Response:", response.data);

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

        console.log("Food Items API Response:", response.data);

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
    return <h2>Loading restaurant details...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  if (!restaurant) {
    return <h2>Restaurant not found!</h2>;
  }

  const categories = [
    "All",
    ...new Set(
      foodItems.map((food) => food.category).filter(Boolean)
    ),
  ];

  const filteredFoods = foodItems.filter((food) => {
    const isAvailable =
      food.available !== false &&
      food.available !== 0;

    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    return isAvailable && matchesCategory;
  });

  // Get the correct food image
  const getFoodImage = (food) => {
    return food.imageUrl || food.image || FALLBACK_IMAGE;
  };

  // Get the correct restaurant image
  const restaurantImage =
    restaurant.imageUrl ||
    restaurant.image ||
    FALLBACK_IMAGE;

  return (
    <div className="restaurant-details-page">

      {/* Restaurant Information */}
      <div className="details-header">
        <div>
          <h1>{restaurant.name}</h1>

          <p>{restaurant.cuisine}</p>

          <div className="details-meta">
            <span className="rating">
              ★ {restaurant.rating}
            </span>

            <span>{restaurant.deliveryTime}</span>

            <span>{restaurant.price}</span>
          </div>
        </div>

        <img
          src={restaurantImage}
          alt={restaurant.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
      </div>

      {/* Menu Heading */}
      <div className="menu-heading">
        <h2>Our Menu</h2>
        <p>Choose your favourite food</p>
      </div>

      {/* Food Categories */}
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

      {/* Menu Error */}
      {menuError && (
        <p className="error-message">
          Menu: {menuError}
        </p>
      )}

      {/* Food Items */}
      <div className="food-grid">
        {filteredFoods.length === 0 ? (
          <p>No food items available.</p>
        ) : (
          filteredFoods.map((food) => {
            const cartItem = cartItems.find(
              (item) => item.id === food.id
            );

            const foodImage = getFoodImage(food);

            return (
              <div className="food-card" key={food.id}>

                <img
                  src={foodImage}
                  alt={food.name}
                  onLoad={() =>
                    console.log("Image loaded:", food.name)
                  }
                  onError={(e) => {
                    console.error(
                      "Image failed:",
                      food.name,
                      e.currentTarget.src
                    );

                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />

                <div className="food-info">
                  <h3>{food.name}</h3>

                  <p>{food.description}</p>

                  <div className="food-bottom">
                    <strong>₹{food.price}</strong>

                    <button
                      className="add-cart-btn"
                      onClick={() =>
                        addToCart({
                          ...food,
                          image: food.image || food.imageUrl || FALLBACK_IMAGE,
                        })
                      }
                    >
                      {cartItem
                        ? `Added (${cartItem.quantity})`
                        : "ADD +"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default RestaurantDetails;
