
import { useLocation, Link } from "react-router-dom";
import "./OrderSuccess.css";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <main className="order-success-empty">
        <div className="order-success-empty-icon">📦</div>
        <h1>No order details found</h1>
        <p>
          We couldn't find order confirmation details in this session.
          You can still browse our restaurants.
        </p>
        <Link to="/restaurants" className="success-primary-btn">
          Explore Restaurants
        </Link>
      </main>
    );
  }

  return (
    <main className="order-success-page">
      <section className="success-card">
        <div className="success-icon" aria-hidden="true">
          ✓
        </div>

        <span className="success-eyebrow">Thank you for choosing us</span>
        <h1>Order Placed Successfully!</h1>
        <p className="success-intro">
          Your order is confirmed. We're getting your delicious food ready!
        </p>

        <div className="success-order-number">
          <span>ORDER NUMBER</span>
          <strong>#{order.orderId ?? "N/A"}</strong>
        </div>

        <div className="order-details">
          <h2>Order Details</h2>

          <div className="success-detail-row">
            <span>Order Status</span>
            <strong className="success-status">
              {order.status || "PENDING"}
            </strong>
          </div>

          <div className="success-detail-row">
            <span>Payment Method</span>
            <strong>
              {order.paymentMethod === "COD"
                ? "Cash on Delivery"
                : order.paymentMethod}
            </strong>
          </div>

          <div className="success-detail-row">
            <span>Mobile Number</span>
            <strong>{order.phone}</strong>
          </div>

          <div className="success-detail-row">
            <span>Delivery Address</span>
            <strong>{order.address}</strong>
          </div>

          <div className="success-detail-row">
            <span>Order Date</span>
            <strong>{order.orderDate}</strong>
          </div>

          <div className="success-items-heading">
            <h3>Ordered Items</h3>
            <span>{order.items?.length || 0} items</span>
          </div>

          {order.items?.map((item) => (
            <div className="success-item" key={item.id}>
              <div className="success-item-info">
                <strong>{item.name}</strong>
                <span>Quantity: {item.quantity}</span>
              </div>

              <strong>
                ₹{Number(item.price) * item.quantity}
              </strong>
            </div>
          ))}

          <div className="success-total">
            <span>Total Amount</span>
            <strong>₹{order.totalAmount}</strong>
          </div>
        </div>

        <div className="success-actions">
          <Link to="/my-orders" className="success-primary-btn">
            View My Orders <span aria-hidden="true">→</span>
          </Link>

          <Link to="/restaurants" className="success-secondary-btn">
            Continue Shopping
          </Link>
        </div>

        <p className="success-footer-note">
          🌿 Fresh food. Happy moments. Thank you for ordering with FoodieExpress!
        </p>
      </section>
    </main>
  );
}

export default OrderSuccess;
