
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

function Cart() {
    const navigate = useNavigate();

  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    totalAmount
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <h1>Your Cart is Empty!</h1>
        <p>Add some delicious food to your cart.</p>
        <Link to="/restaurants" className="shop-btn">
          Explore Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">

      <h1>My Shopping Cart</h1>

      <div className="cart-container">

        <div className="cart-items">

          {cartItems.map((item) => (

            <div className="cart-item" key={item.id}>

              <img src={item.image} alt={item.name} />

              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p>₹{item.price}</p>

                <div className="quantity-controls">

                  <button
                    onClick={() => decreaseQuantity(item.id)}
                  >
                    -
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() => increaseQuantity(item.id)}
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
                  className="remove-btn"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>

              </div>

            </div>

          ))}

        </div>

        <div className="cart-summary">

          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Total Items</span>
            <span>
              {cartItems.reduce(
                (total, item) => total + item.quantity, 0
              )}
            </span>
          </div>

          <div className="summary-row">
            <span>Total Amount</span>
            <strong>₹{totalAmount}</strong>
          </div>

          <button className="checkout-btn"
                onClick={() => navigate("/checkout")}>
                        Proceed to Checkout
         </button>

        </div>

      </div>

    </div>
  );
}


export default Cart;
