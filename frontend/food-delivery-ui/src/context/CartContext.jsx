
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from "react";

import api from "../services/api";

const CartContext = createContext();

// Convert backend CartItem into frontend food format
const mapCartItem = (cartItem) => ({
  ...cartItem.foodItem,
  id: cartItem.foodItem.id,
  cartItemId: cartItem.id,
  quantity: cartItem.quantity
});

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [cartError, setCartError] = useState("");

  // Fetch latest cart from backend
  const refreshCart = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setCartItems([]);
      return;
    }

    try {
      setIsCartLoading(true);
      setCartError("");

      const response = await api.get("/cart");

      const formattedItems = response.data.map(mapCartItem);

      setCartItems(formattedItems);

    } catch (error) {
      console.error("Error fetching cart:", error);
      setCartError("Unable to load cart.");

    } finally {
      setIsCartLoading(false);
    }
  }, []);

  // Load cart when application starts
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  // Add food to cart
  const addToCart = async (food) => {
    try {
      setCartError("");

      await api.post(`/cart/add/${food.id}`);

      await refreshCart();

    } catch (error) {
      console.error("Error adding food:", error);
      setCartError("Unable to add food to cart.");
      throw error;
    }
  };

  // Increase quantity
  const increaseQuantity = async (id) => {
    try {
      setCartError("");

      await api.put(`/cart/increase/${id}`);

      await refreshCart();

    } catch (error) {
      console.error("Error increasing quantity:", error);
      setCartError("Unable to increase quantity.");
      throw error;
    }
  };

  // Decrease quantity
  const decreaseQuantity = async (id) => {
    try {
      setCartError("");

      await api.put(`/cart/decrease/${id}`);

      await refreshCart();

    } catch (error) {
      console.error("Error decreasing quantity:", error);
      setCartError("Unable to decrease quantity.");
      throw error;
    }
  };

  // Remove food from cart
  const removeFromCart = async (id) => {
    try {
      setCartError("");

      await api.delete(`/cart/remove/${id}`);

      await refreshCart();

    } catch (error) {
      console.error("Error removing food:", error);
      setCartError("Unable to remove food from cart.");
      throw error;
    }
  };

  // Clear cart through backend
  const clearCart = async () => {
    try {
      setCartError("");

      await api.delete("/cart/clear");

      setCartItems([]);

    } catch (error) {
      console.error("Error clearing cart:", error);
      setCartError("Unable to clear cart.");
      throw error;
    }
  };

  // Clear only frontend state after successful order placement
  const clearLocalCart = () => {
    setCartItems([]);
    setCartError("");
  };

  // Calculate total price
  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        clearLocalCart,
        totalAmount,
        isCartLoading,
        cartError,
        refreshCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
