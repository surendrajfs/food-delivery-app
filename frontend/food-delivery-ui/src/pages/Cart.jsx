
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();

  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    totalAmount,
  } = useCart();

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <span className="cart-eyebrow">YOUR FOOD BAG</span>
          <h1>Your cart is empty!</h1>
          <p>
            Looks like you haven't added anything delicious yet.
            Explore our restaurants and find your favourites.
          </p>

          <Link to="/restaurants" className="shop-btn">
            Explore Restaurants
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <div>
          <span className="cart-eyebrow">FRESHLY PICKED FOR YOU</span>
          <h1>My Shopping Cart<span>.</span></h1>
          <p>Review your items before placing your order.</p>
        </div>

        <span className="cart-item-count">
          {totalItems} {totalItems === 1 ? "Item" : "Items"}
        </span>
      </div>

      <div className="cart-container">
        <section className="cart-items">
          <div className="cart-section-heading">
            <h2>Your Items</h2>
            <span>{cartItems.length} products</span>
          </div>

          {cartItems.map((item) => (
            <article className="cart-item" key={item.id}>
              <div className="cart-item-image">
                <img
                  src={item.image || item.imageUrl}
                  alt={item.name}
                />
              </div>

              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p className="cart-unit-price">₹{item.price} each</p>

                <div className="quantity-controls">
                  <button
                    type="button"
                    onClick={() => decreaseQuantity(item.id)}
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => increaseQuantity(item.id)}
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="cart-item-total">
                <strong>
                  ₹{item.price * item.quantity}
                </strong>

                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}

          <div className="cart-footer-actions">
            <Link to="/restaurants" className="continue-shopping">
              ← Continue Shopping
            </Link>

            <button
              type="button"
              className="clear-cart-btn"
              onClick={clearCart}
            >
              Clear Cart
            </button>
          </div>
        </section>

        <aside className="cart-summary">
          <h2>Order Summary</h2>
          <p className="summary-subtitle">
            Your delicious order at a glance.
          </p>

          <div className="summary-row">
            <span>Total Items</span>
            <span>{totalItems}</span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>₹{totalAmount}</strong>
          </div>

          <div className="summary-row summary-total">
            <span>Total Amount</span>
            <strong>₹{totalAmount}</strong>
          </div>

          <p className="summary-note">
            Delivery charges, if applicable, will be shown at checkout.
          </p>

          <button
            type="button"
            className="checkout-btn"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout →
          </button>

          <div className="secure-checkout">
            <span>✓</span>
            Fresh food, easy ordering
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Cart;
