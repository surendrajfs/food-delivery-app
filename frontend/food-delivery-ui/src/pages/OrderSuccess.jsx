import { useLocation, Link } from "react-router-dom";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="empty-cart">
        <h2>No order details found!</h2>
        <Link to="/restaurants" className="shop-btn">
          Explore Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="order-success-page">
      <div className="success-card">
        <div className="success-icon">✓</div>

        <h1>Order Placed Successfully!</h1>

        <p>Thank you for ordering with FoodieExpress.</p>

        <div className="order-details">
          <h3>Order Details</h3>

          <p>
            <strong>Order ID:</strong> #{order.orderId}
          </p>

          <p>
            <strong>Status:</strong> {order.status}
          </p>

          <p>
            <strong>Payment:</strong> {order.paymentMethod}
          </p>

          <p>
            <strong>Phone:</strong> {order.phone}
          </p>

          <p>
            <strong>Delivery Address:</strong> {order.address}
          </p>

          <p>
            <strong>Order Date:</strong> {order.orderDate}
          </p>

          <h3>Ordered Items</h3>

          {order.items?.map((item) => (
            <p key={item.id}>
              {item.name} × {item.quantity} — ₹
              {item.price * item.quantity}
            </p>
          ))}

          <h3>Total: ₹{order.totalAmount}</h3>
        </div>

        <Link to="/my-orders" className="shop-btn">
          View My Orders
        </Link>

        <Link to="/restaurants" className="shop-btn">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;