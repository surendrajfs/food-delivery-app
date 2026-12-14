
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function Checkout() {
  const {
    cartItems,
    totalAmount,
    clearLocalCart,
    refreshCart
  } = useCart();

  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      navigate("/restaurants");
      return;
    }

    if (!address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (paymentMethod !== "COD") {
      setError("Online payment is not available yet. Please select COD.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Place order through Spring Boot
      const response = await api.post("/orders/place", {
        deliveryAddress: address.trim()
      });

      const savedOrder = response.data;

      // Prepare actual saved order details
      const order = {
        orderId: savedOrder.id ?? savedOrder.orderId,
        status: savedOrder.status,
        totalAmount: savedOrder.totalAmount ?? totalAmount,
        address: savedOrder.deliveryAddress ?? address.trim(),
        phone,
        paymentMethod,
        orderDate: savedOrder.orderDate ?? new Date().toLocaleString(),
        items: cartItems
      };

      // Backend has successfully placed the order and cleared the cart.
      // Clear frontend state immediately.
      clearLocalCart();

      // Synchronize frontend cart with backend.
      await refreshCart();

      // Navigate after cart synchronization.
      navigate("/order-success", {
        replace: true,
        state: { order }
      });

    } catch (err) {
      console.error("Order placement failed:", err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to place your order. Please try again.";

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your cart is empty!</h2>
        <Link to="/restaurants" className="shop-btn">
          Explore Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      <div className="checkout-container">
        <form
          className="checkout-form"
          onSubmit={handlePlaceOrder}
        >
          <h2>Delivery Details</h2>

          {error && (
            <p className="error-message" style={{ color: "red" }}>
              {error}
            </p>
          )}

          <label>Delivery Address</label>

          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your full delivery address"
            required
            rows="4"
            disabled={loading}
          />

          <label>Mobile Number</label>

          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your mobile number"
            maxLength="10"
            required
            disabled={loading}
          />

          <h2>Payment Method</h2>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="COD"
              checked={paymentMethod === "COD"}
              onChange={(e) => setPaymentMethod(e.target.value)}
              disabled={loading}
            />
            Cash on Delivery
          </label>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="ONLINE"
              checked={paymentMethod === "ONLINE"}
              onChange={(e) => setPaymentMethod(e.target.value)}
              disabled={loading}
            />
            Online Payment (Coming Soon)
          </label>

          <button
            type="submit"
            className="place-order-btn"
            disabled={loading}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        <div className="checkout-summary">
          <h2>Order Summary</h2>

          {cartItems.map((item) => (
            <div className="checkout-item" key={item.id}>
              <span>
                {item.name} × {item.quantity}
              </span>

              <strong>
                ₹{item.price * item.quantity}
              </strong>
            </div>
          ))}

          <hr />

          <div className="checkout-total">
            <span>Total Amount</span>
            <strong>₹{totalAmount}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
