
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

const LIVE_THRESHOLD_MS = 30 * 1000;
const DELAYED_THRESHOLD_MS = 60 * 1000;

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Backend LocalDateTime values do not contain a timezone.
// Interpret them as India Standard Time.
const parseLocationDate = (value) => {
  if (!value) return null;

  let dateValue = value;

  if (
    typeof dateValue === "string" &&
    !/[zZ]|[+-]\d{2}:\d{2}$/.test(dateValue)
  ) {
    dateValue = `${dateValue}+05:30`;
  }

  const parsedDate = new Date(dateValue);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const getRelativeUpdateTime = (ageMs) => {
  if (ageMs < 10 * 1000) {
    return "Updated just now";
  }

  const seconds = Math.floor(ageMs / 1000);

  if (seconds < 60) {
    return `Updated ${seconds} seconds ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `Updated ${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  return `Updated ${hours} hour${hours === 1 ? "" : "s"} ago`;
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

function DeliveryLocation({ orderId, status }) {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  const currentStatus = status?.toUpperCase();

  const isFinished =
    currentStatus === "DELIVERED" ||
    currentStatus === "CANCELLED";

  useEffect(() => {
    let isMounted = true;
    let intervalId;

    const fetchLocation = async () => {
      try {
        const response = await api.get(
          `/orders/${orderId}/delivery-location`
        );

        if (isMounted) {
          setLocation(response.data);
          setLocationError("");
        }
      } catch (err) {
        if (isMounted) {
          setLocationError(
            "Unable to refresh the delivery partner's GPS location. The partner may have a GPS or network connection problem."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    setLocation(null);
    setLocationError("");
    setLoading(true);

    if (isFinished) {
      setLoading(false);
    } else {
      fetchLocation();

      // Fetch the latest delivery location every 10 seconds.
      intervalId = setInterval(fetchLocation, 10000);
    }

    return () => {
      isMounted = false;

      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [orderId, isFinished]);

  // Refresh the displayed GPS age every five seconds.
  useEffect(() => {
    if (isFinished) {
      return;
    }

    const timerId = setInterval(() => {
      setCurrentTime(Date.now());
    }, 5000);

    return () => clearInterval(timerId);
  }, [isFinished]);

  const hasCoordinates =
    Number.isFinite(location?.latitude) &&
    Number.isFinite(location?.longitude);

  const updatedAt = parseLocationDate(
    location?.locationUpdatedAt
  );

  const ageMs = updatedAt
    ? Math.max(0, currentTime - updatedAt.getTime())
    : null;

  let trackingStatus = "unavailable";
  let trackingLabel = "Location Unavailable";
  let trackingMessage =
    "Waiting for the delivery partner to share their GPS location.";

  if (hasCoordinates && updatedAt && ageMs !== null) {
    if (ageMs <= LIVE_THRESHOLD_MS) {
      trackingStatus = "live";
      trackingLabel = "Live";
      trackingMessage =
        "The delivery partner's location is updating normally.";
    } else if (ageMs <= DELAYED_THRESHOLD_MS) {
      trackingStatus = "delayed";
      trackingLabel = "Delayed";
      trackingMessage =
        "The latest GPS location is slightly delayed. Please wait for the next update.";
    } else {
      trackingStatus = "stale";
      trackingLabel = "Stale";
      trackingMessage =
        "The GPS location has not been updated recently. The delivery partner may have a GPS or network connection problem.";
    }
  } else if (hasCoordinates && !updatedAt) {
    trackingStatus = "unavailable";
    trackingLabel = "Update Time Unavailable";
    trackingMessage =
      "A GPS location is available, but its update time cannot be verified.";
  }

  const mapUrl = hasCoordinates
    ? `https://maps.google.com/maps?q=${location.latitude},${location.longitude}&z=16&output=embed`
    : "";

  const externalMapUrl = hasCoordinates
    ? `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    : "";

  return (
    <section className="customer-delivery-location">
      <div className="customer-location-heading">
        <div>
          <span className="customer-location-icon">📍</span>
          <h3>Delivery Partner Location</h3>
        </div>
      </div>

      {isFinished ? (
        <p className="customer-location-message">
          Live delivery tracking has ended because this order is{" "}
          {formatStatus(currentStatus).toLowerCase()}.
        </p>
      ) : loading ? (
        <p className="customer-location-message">
          Fetching delivery partner location...
        </p>
      ) : (
        <>
          <div className="customer-location-tracking-status">
            <span
              className={`location-status-badge ${trackingStatus}`}
              role="status"
            >
              <span />
              {trackingLabel}
            </span>

            <p
              className={`tracking-status-message ${trackingStatus}`}
              role="status"
            >
              {trackingMessage}
            </p>

            {updatedAt && (
              <p className="customer-location-updated">
                {getRelativeUpdateTime(ageMs)}
                {" · "}
                Last updated:{" "}
                {updatedAt.toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}
              </p>
            )}
          </div>

          {locationError && (
            <p
              className="customer-location-refresh-warning"
              role="alert"
            >
              {locationError}
            </p>
          )}

          {hasCoordinates ? (
            <>
              <div className="customer-location-partner">
                <strong>
                  {location.partnerName || "Delivery Partner"}
                </strong>

                <span>Assigned delivery partner</span>
              </div>

              <div className="customer-location-map-container">
                <iframe
                  title="Delivery partner location"
                  src={mapUrl}
                  width="100%"
                  height="320"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <div className="customer-location-coordinates">
                <p>
                  <strong>Latitude:</strong>{" "}
                  {location.latitude}
                </p>

                <p>
                  <strong>Longitude:</strong>{" "}
                  {location.longitude}
                </p>
              </div>

              <a
                href={externalMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="customer-location-map-btn"
              >
                Open Location in Google Maps →
              </a>
            </>
          ) : (
            <p className="customer-location-message" role="status">
              {locationError ||
                "The delivery partner's GPS location is not available yet."}
            </p>
          )}
        </>
      )}
    </section>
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

      setOrders(
        Array.isArray(response.data) ? response.data : []
      );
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

          <p>
            Track your orders and revisit your delicious choices.
          </p>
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
            Your next delicious meal is waiting. Explore our
            restaurants and place your first order!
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
                        ? new Date(order.orderDate).toLocaleString(
                            "en-IN"
                          )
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
                    {order.deliveryAddress ||
                      "Address not available"}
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
                  View Details{" "}
                  <span aria-hidden="true">→</span>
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

          <DeliveryLocation
            orderId={selectedOrder.id}
            status={selectedOrder.status}
          />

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
