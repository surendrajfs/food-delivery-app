
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";

function Checkout() {

  const {
  cartItems,
  totalAmount,
  clearCart
} = useCart();

  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const handlePlaceOrder = (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      navigate("/restaurants");
      return;
    }

    const order = {
      orderId: "FE" + Date.now(),
      items: cartItems,
      totalAmount,
      address,
      phone,
      paymentMethod,
      orderDate: new Date().toLocaleString(),
      status: "PLACED"
    };

    clearCart();

navigate("/order-success", {
  state: { order }
});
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

          <label>Delivery Address</label>

          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your full delivery address"
            required
            rows="4"
          />

          <label>Mobile Number</label>

          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your mobile number"
            pattern="[0-9]{10}"
            maxLength="10"
            required
          />

          <h2>Payment Method</h2>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="COD"
              checked={paymentMethod === "COD"}
              onChange={(e) => setPaymentMethod(e.target.value)}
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
            />
            Online Payment (Coming Soon)
          </label>

          <button type="submit" className="place-order-btn">
            Place Order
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
