
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import "./Checkout.css";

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
      setError("Online payment is not available yet. Please select Cash on Delivery.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/orders/place", {
        deliveryAddress: address.trim()
      });

      const savedOrder = response.data;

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

      // Backend has placed the order and cleared its cart.
      clearLocalCart();

      // Synchronize frontend cart with backend.
      await refreshCart();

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
      <main className="checkout-empty">
        <div className="checkout-empty-icon" aria-hidden="true">
          🛒
        </div>
        <h1>Your cart is empty</h1>
        <p>Add some delicious food before proceeding to checkout.</p>
        <Link to="/restaurants" className="checkout-primary-btn">
          Explore Restaurants
        </Link>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-heading">
        <span className="checkout-eyebrow">Almost there!</span>
        <h1>Complete Your Order</h1>
        <p>Enter your delivery details and confirm your order.</p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <section className="checkout-section">
            <div className="checkout-section-heading">
              <span className="checkout-step">01</span>
              <div>
                <h2>Delivery Details</h2>
                <p>Where should we deliver your food?</p>
              </div>
            </div>

            {error && (
              <div className="checkout-error" role="alert">
                <span aria-hidden="true">!</span>
                {error}
              </div>
            )}

            <div className="checkout-field">
              <label htmlFor="delivery-address">Delivery Address</label>
              <textarea
                id="delivery-address"
                name="deliveryAddress"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setError("");
                }}
                placeholder="House number, street, area, city, PIN code..."
                rows={4}
                required
                disabled={loading}
                autoComplete="street-address"
              />
            </div>

            <div className="checkout-field">
              <label htmlFor="delivery-phone">Mobile Number</label>
              <input
                id="delivery-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                  setError("");
                }}
                placeholder="10-digit mobile number"
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                required
                disabled={loading}
                autoComplete="tel"
              />
              <small>Enter a valid 10-digit Indian mobile number.</small>
            </div>
          </section>

          <section className="checkout-section">
            <div className="checkout-section-heading">
              <span className="checkout-step">02</span>
              <div>
                <h2>Payment Method</h2>
                <p>Choose how you would like to pay.</p>
              </div>
            </div>

            <label className={`checkout-payment-option ${paymentMethod === "COD" ? "selected" : ""}`}>
              <input
                type="radio"
                name="payment"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  setError("");
                }}
                disabled={loading}
              />
              <span className="checkout-payment-icon" aria-hidden="true">
                💵
              </span>
              <span className="checkout-payment-copy">
                <strong>Cash on Delivery</strong>
                <small>Pay when your order arrives.</small>
              </span>
              <span className="checkout-payment-check" aria-hidden="true">
                ✓
              </span>
            </label>

            <label className={`checkout-payment-option ${paymentMethod === "ONLINE" ? "selected" : ""}`}>
              <input
                type="radio"
                name="payment"
                value="ONLINE"
                checked={paymentMethod === "ONLINE"}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  setError("");
                }}
                disabled={loading}
              />
              <span className="checkout-payment-icon" aria-hidden="true">
                💳
              </span>
              <span className="checkout-payment-copy">
                <strong>Online Payment</strong>
                <small>Online payments are coming soon.</small>
              </span>
              <span className="checkout-coming-soon">Coming soon</span>
            </label>
          </section>

          <button
            type="submit"
            className="checkout-place-order"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="checkout-spinner" aria-hidden="true" />
                Placing Your Order...
              </>
            ) : (
              <>
                Place Order
                <span aria-hidden="true">→</span>
              </>
            )}
          </button>

          <p className="checkout-secure-note">
            🔒 Your order details are securely submitted.
          </p>
        </form>

        <aside className="checkout-summary">
          <div className="checkout-summary-heading">
            <div>
              <span className="checkout-eyebrow">Your selection</span>
              <h2>Order Summary</h2>
            </div>
            <span className="checkout-item-count">
              {cartItems.reduce((count, item) => count + item.quantity, 0)} items
            </span>
          </div>

          <div className="checkout-items">
            {cartItems.map((item) => (
              <div className="checkout-item" key={item.id}>
                <div className="checkout-item-image">
                  {item.image || item.imageUrl ? (
                    <img
                      src={item.image || item.imageUrl}
                      alt={item.name}
                    />
                  ) : (
                    <span aria-hidden="true">🍽️</span>
                  )}
                </div>

                <div className="checkout-item-details">
                  <strong>{item.name}</strong>
                  <span>Quantity: {item.quantity}</span>
                </div>

                <strong className="checkout-item-price">
                  ₹{Number(item.price) * item.quantity}
                </strong>
              </div>
            ))}
          </div>

          <div className="checkout-summary-divider" />

          <div className="checkout-total-row">
            <span>Subtotal</span>
            <strong>₹{totalAmount}</strong>
          </div>

          <div className="checkout-total-row">
            <span>Delivery Fee</span>
            <strong className="checkout-free">Free</strong>
          </div>

          <div className="checkout-summary-divider" />

          <div className="checkout-grand-total">
            <span>Total Amount</span>
            <strong>₹{totalAmount}</strong>
          </div>

          <div className="checkout-summary-note">
            <span aria-hidden="true">🌿</span>
            <p>Fresh food, carefully prepared and delivered to your door.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;
