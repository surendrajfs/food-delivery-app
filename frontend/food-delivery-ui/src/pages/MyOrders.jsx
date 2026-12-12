
import { useEffect, useState } from "react";
import api from "../services/api";
import "./MyOrders.css";

const orderSteps = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

function OrderTracking({ status }) {
  const currentStatus = status?.toUpperCase();
  const currentIndex = orderSteps.indexOf(currentStatus);

  if (currentStatus === "CANCELLED") {
    return (
      <div className="tracking-cancelled">
        <span>✕</span>
        <div>
          <strong>Order Cancelled</strong>
          <p>This order has been cancelled.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-tracking">
      <h4>Order Tracking</h4>

      <div className="tracking-steps">
        {orderSteps.map((step, index) => {
          const completed = index <= currentIndex;
          const active = index === currentIndex;

          return (
            <div
              className={`tracking-step ${completed ? "completed" : ""} ${
                active ? "active" : ""
              }`}
              key={step}
            >
              <div className="tracking-indicator">
                {completed ? "✓" : index + 1}
              </div>

              <span>
                {step === "OUT_FOR_DELIVERY"
                  ? "Out for Delivery"
                  : step.charAt(0) + step.slice(1).toLowerCase()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const fetchMyOrders = async () => {
    try {
      setError("");
      const response = await api.get("/orders/my-orders");
      setOrders(response.data);
    } catch (err) {
      setError("Unable to load your orders. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (orderId) => {
    setDetailsLoading(true);
    setSelectedOrder(null);
    setError("");

    try {
      const response = await api.get(`/orders/${orderId}`);
      setSelectedOrder(response.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load order details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  if (loading) {
    return <h2 className="orders-message">Loading orders...</h2>;
  }

  if (error && orders.length === 0) {
    return <h2 className="orders-message">{error}</h2>;
  }

  return (
    <div className="my-orders-page">
      <div className="orders-title">
        <h1>My Orders</h1>

        <button
          className="refresh-orders-btn"
          onClick={fetchMyOrders}
        >
          ↻ Refresh Orders
        </button>
      </div>

      {error && <p className="orders-error">{error}</p>}

      {orders.length === 0 ? (
        <p className="orders-message">
          You haven't placed any orders yet.
        </p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order.id}>
              <div className="order-header">
                <h3>Order #{order.id}</h3>

                <span
                  className={`order-status ${order.status?.toLowerCase()}`}
                >
                  {order.status}
                </span>
              </div>

              <p>
                <strong>Delivery Address:</strong> {order.deliveryAddress}
              </p>

              <p>
                <strong>Total Amount:</strong> ₹{order.totalAmount}
              </p>

              <p>
                <strong>Order Date:</strong>{" "}
                {new Date(order.orderDate).toLocaleString("en-IN")}
              </p>

              <OrderTracking status={order.status} />

              <button
                className="view-details-btn"
                onClick={() => handleViewDetails(order.id)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      {detailsLoading && (
        <p className="orders-message">Loading order details...</p>
      )}

      {selectedOrder && (
        <div className="order-details-card">
          <h2>Order #{selectedOrder.id} Details</h2>

          <h3>Food Items</h3>

          {selectedOrder.items.map((item) => (
            <div className="order-item" key={item.id}>
              <span>{item.foodName}</span>

              <span>
                {item.quantity} × ₹{item.price}
              </span>

              <strong>₹{item.subtotal}</strong>
            </div>
          ))}

          <div className="order-total">
            Total: ₹{selectedOrder.totalAmount}
          </div>

          <button
            className="close-details-btn"
            onClick={() => setSelectedOrder(null)}
          >
            Close Details
          </button>
        </div>
      )}
    </div>
  );
}

export default MyOrders;
