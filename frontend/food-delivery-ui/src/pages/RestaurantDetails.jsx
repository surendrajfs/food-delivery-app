
import { useState } from "react";
import { useParams } from "react-router-dom";

import restaurants from "../data/restaurants";
import foodItems from "../data/foodItems";

function RestaurantDetails() {

  // Get restaurant ID from the URL
  const { id } = useParams();

  // Find the selected restaurant
  const restaurant = restaurants.find(
    (item) => item.id === Number(id)
  );

  // Store selected food category
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Store quantities added to cart on this page
  const [cart, setCart] = useState({});

  // Handle invalid restaurant ID
  if (!restaurant) {
    return <h2>Restaurant not found!</h2>;
  }

  // Get food items belonging to this restaurant
  const restaurantFoods = foodItems.filter(
    (food) => food.restaurantId === restaurant.id
  );

  // Get unique categories for this restaurant
  const categories = [
    "All",
    ...new Set(restaurantFoods.map((food) => food.category))
  ];

  // Filter food items by selected category
  const filteredFoods =
    selectedCategory === "All"
      ? restaurantFoods
      : restaurantFoods.filter(
          (food) => food.category === selectedCategory
        );

  // Add food to cart
  const addToCart = (food) => {
    setCart((previousCart) => ({
      ...previousCart,
      [food.id]: (previousCart[food.id] || 0) + 1
    }));
  };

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
          src={restaurant.image}
          alt={restaurant.name}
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

      {/* Food Items */}
      <div className="food-grid">

        {filteredFoods.map((food) => (

          <div className="food-card" key={food.id}>

            <img
              src={food.image}
              alt={food.name}
            />

            <div className="food-info">

              <h3>{food.name}</h3>

              <p>{food.description}</p>

              <div className="food-bottom">

                <strong>₹{food.price}</strong>

                <button
                  className="add-cart-btn"
                  onClick={() => addToCart(food)}
                >
                  {cart[food.id]
                    ? `Added (${cart[food.id]})`
                    : "ADD +"}
                </button>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}

export default RestaurantDetails;
