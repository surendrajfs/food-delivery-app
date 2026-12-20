
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./MyOrders.css";

const orderSteps = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

function OrderTracking({ status }) {
  const currentStatus = status?.toUpperCase();
  const currentIndex = orderSteps.indexOf(currentStatus);

  if (currentStatus === "CANCELLED") {
    return (
      <div className="tracking-cancelled">
        <span className="tracking-cancelled-icon">✕</span>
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
          const completed =
            currentIndex >= 0 && index <= currentIndex;

          const active = index === currentIndex;

          return (
            <div
              className={`tracking-step ${
                completed ? "completed" : ""
              } ${active ? "active" : ""}`}
              key={step}
            >
              <div className="tracking-indicator">
                {completed ? "✓" : index + 1}
              </div>

              <span>{formatStatus(step)}</span>
            </div>
          );
        })}
      </div>

      {currentIndex === -1 && (
        <p className="tracking-unknown">
          Current status: {formatStatus(currentStatus)}
        </p>
      )}

      {currentStatus === "DELIVERED" && (
        <p className="tracking-delivered-message">
          Your order has been delivered. Enjoy your meal!
        </p>
      )}
    </div>
  );
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchMyOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/orders/my-orders");
      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Unable to load orders:", err);
      setError("Unable to load your orders. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const handleViewDetails = async (orderId) => {
    setDetailsLoading(true);
    setSelectedOrder(null);
    setError("");

    try {
      const response = await api.get(`/orders/${orderId}`);
      setSelectedOrder(response.data);
    } catch (err) {
      console.error("Unable to load order details:", err);
      setError("Unable to load order details. Please try again.");
    } finally {
      setDetailsLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="orders-state-page">
        <div className="orders-loading-spinner" />
        <h2>Loading your orders...</h2>
        <p>Just a moment while we get your order history.</p>
      </main>
    );
  }

  if (error && orders.length === 0) {
    return (
      <main className="orders-state-page">
        <div className="orders-state-icon">!</div>
        <h2>Couldn't load your orders</h2>
        <p>{error}</p>
        <button
          className="orders-primary-btn"
          onClick={() => fetchMyOrders()}
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="my-orders-page">
      <div className="orders-heading">
        <div>
          <span className="orders-eyebrow">
            Your FoodieExpress history
          </span>
          <h1>My Orders</h1>
          <p>Track your orders and revisit your delicious choices.</p>
        </div>

        <button
          className="refresh-orders-btn"
          onClick={() => fetchMyOrders(true)}
          disabled={refreshing}
        >
          <span aria-hidden="true">↻</span>
          {refreshing ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      {error && (
        <p className="orders-error" role="alert">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <section className="orders-empty">
          <div className="orders-empty-icon">🍽️</div>
          <h2>No orders yet</h2>
          <p>
            Your next delicious meal is waiting. Explore our restaurants
            and place your first order!
          </p>
          <Link to="/restaurants" className="orders-primary-btn">
            Explore Restaurants
          </Link>
        </section>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-header">
                <div>
                  <span className="order-reference">
                    ORDER REFERENCE
                  </span>
                  <h2>Order #{order.id}</h2>
                </div>

                <span
                  className={`order-status ${
                    order.status?.toLowerCase() || "unknown"
                  }`}
                >
                  {formatStatus(order.status)}
                </span>
              </div>

              <div className="order-overview">
                <div className="order-overview-item">
                  <span className="order-info-icon">₹</span>
                  <div>
                    <small>Total Amount</small>
                    <strong>₹{order.totalAmount}</strong>
                  </div>
                </div>

                <div className="order-overview-item">
                  <span className="order-info-icon">📅</span>
                  <div>
                    <small>Order Date</small>
                    <strong>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleString("en-IN")
                        : "Not available"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="order-address">
                <span aria-hidden="true">📍</span>
                <div>
                  <small>Delivery Address</small>
                  <p>
                    {order.deliveryAddress || "Address not available"}
                  </p>
                </div>
              </div>

              <OrderTracking status={order.status} />

              <div className="order-card-footer">
                <span>Thank you for choosing FoodieExpress!</span>
                <button
                  className="view-details-btn"
                  onClick={() => handleViewDetails(order.id)}
                  disabled={detailsLoading}
                >
                  View Details <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {detailsLoading && (
        <div className="order-details-loading" role="status">
          <div className="orders-loading-spinner" />
          Loading order details...
        </div>
      )}

      {selectedOrder && (
        <section className="order-details-card">
          <div className="order-details-heading">
            <div>
              <span className="orders-eyebrow">
                Your order breakdown
              </span>
              <h2>Order #{selectedOrder.id} Details</h2>
            </div>

            <button
              className="close-details-btn"
              onClick={() => setSelectedOrder(null)}
              aria-label="Close order details"
            >
              ✕
            </button>
          </div>

          <h3>Food Items</h3>

          {selectedOrder.items?.map((item) => (
            <div className="order-item" key={item.id}>
              <div className="order-item-name">
                <strong>{item.foodName}</strong>
                <span>
                  {item.quantity} × ₹{item.price}
                </span>
              </div>
              <strong>₹{item.subtotal}</strong>
            </div>
          ))}

          <div className="order-total">
            <span>Total Amount</span>
            <strong>₹{selectedOrder.totalAmount}</strong>
          </div>

          <button
            className="close-details-text-btn"
            onClick={() => setSelectedOrder(null)}
          >
            Close Details
          </button>
        </section>
      )}
    </main>
  );
}

export default MyOrders;
