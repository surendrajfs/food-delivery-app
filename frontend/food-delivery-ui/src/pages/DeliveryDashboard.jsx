
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./DeliveryDashboard.css";

function getErrorMessage(error) {
  const data = error.response?.data;
  if (typeof data === "string") return data;

  return (
    data?.message ||
    data?.error ||
    "Something went wrong. Please try again."
  );
}

function formatDate(dateValue) {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return dateValue;

  return date.toLocaleString();
}

function getLocationErrorMessage(geoError) {
  if (geoError.code === 1) {
    return "Location permission denied. Please allow location access in your browser.";
  }

  if (geoError.code === 2) {
    return "Your current location is unavailable. Check your device GPS.";
  }

  if (geoError.code === 3) {
    return "Location request timed out. Please try again.";
  }

  return "Unable to retrieve your location.";
}

function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState(null);
  const [isAvailable, setIsAvailable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [automaticTracking, setAutomaticTracking] = useState(false);
  const [trackingMessage, setTrackingMessage] = useState("");
  const [trackingRetry, setTrackingRetry] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [lastLocation, setLastLocation] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/delivery/orders");
      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPartnerDetails = useCallback(async () => {
    try {
      setError("");

      const [profileResponse, availabilityResponse] = await Promise.all([
        api.get("/delivery/profile"),
        api.get("/delivery/availability"),
      ]);

      setProfile(profileResponse.data);
      setIsAvailable(Boolean(availabilityResponse.data.available));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    fetchPartnerDetails();
  }, [fetchOrders, fetchPartnerDetails]);

  // Automatic GPS tracking is active only during an ongoing delivery.
  const hasActiveDelivery = orders.some(
    (order) =>
      order.assignmentStatus === "ACCEPTED" &&
      ["PICKED_UP", "OUT_FOR_DELIVERY"].includes(order.orderStatus)
  );

  useEffect(() => {
    if (!hasActiveDelivery) {
      setAutomaticTracking(false);
      setTrackingMessage("");
      return undefined;
    }

    if (!navigator.geolocation) {
      setAutomaticTracking(false);
      setTrackingMessage(
        "GPS is not supported by this browser. Please use a supported browser."
      );
      return undefined;
    }

    let isCurrent = true;
    let watchId = null;
    let requestInProgress = false;
    let nextUpdateAllowedAt = 0;
    let retryDelay = 5000;

    const stopWatcher = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
    };

    setAutomaticTracking(true);
    setTrackingMessage("Waiting for your current GPS location...");
    setError("");

    watchId = navigator.geolocation.watchPosition(
      async (position) => {
        if (!isCurrent || requestInProgress) return;

        const now = Date.now();
        if (now < nextUpdateAllowedAt) return;

        const { latitude, longitude } = position.coords;

        requestInProgress = true;
        nextUpdateAllowedAt = now + 5000;

        try {
          await api.put("/delivery/location", {
            latitude,
            longitude,
          });

          if (isCurrent) {
            setLastLocation({ latitude, longitude });

            setTrackingMessage(
              `Location updated successfully at ${new Date().toLocaleTimeString()}.`
            );

            retryDelay = 5000;
            nextUpdateAllowedAt = Date.now() + 5000;
          }
        } catch (err) {
          if (isCurrent) {
            setTrackingMessage(
              `Location update failed. Retrying automatically in ${
                retryDelay / 1000
              } seconds. ${getErrorMessage(err)}`
            );

            nextUpdateAllowedAt = Date.now() + retryDelay;
            retryDelay = Math.min(retryDelay * 2, 30000);
          }
        } finally {
          requestInProgress = false;
        }
      },
      (geoError) => {
        if (!isCurrent) return;

        const message = getLocationErrorMessage(geoError);
        setTrackingMessage(message);

        if (geoError.code === 1) {
          stopWatcher();
          setAutomaticTracking(false);

          setTrackingMessage(
            `${message} Allow location access and select Retry Automatic Tracking.`
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 5000,
      }
    );

    return () => {
      isCurrent = false;
      stopWatcher();
      setAutomaticTracking(false);
    };
  }, [hasActiveDelivery, trackingRetry]);

  // Manually share the current GPS location when needed.
  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    setError("");
    setSuccess("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          await api.put("/delivery/location", {
            latitude,
            longitude,
          });

          setLastLocation({ latitude, longitude });

          setSuccess(
            `Location updated successfully. Latitude: ${latitude.toFixed(
              6
            )}, Longitude: ${longitude.toFixed(6)}`
          );
        } catch (err) {
          setError(getErrorMessage(err));
        } finally {
          setLocationLoading(false);
        }
      },
      (geoError) => {
        setError(getLocationErrorMessage(geoError));
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const handleAvailabilityToggle = async () => {
    if (isAvailable === null) return;

    const nextAvailability = !isAvailable;

    try {
      setAvailabilityLoading(true);
      setError("");
      setSuccess("");

      const response = await api.put("/delivery/availability", {
        available: nextAvailability,
      });

      setIsAvailable(Boolean(response.data.available));

      setSuccess(
        response.data.message ||
          (nextAvailability
            ? "You are now available for delivery assignments."
            : "You are now unavailable for delivery assignments.")
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const handleAssignmentAction = async (orderId, action) => {
    try {
      setActionLoading({ orderId, action });
      setError("");
      setSuccess("");

      await api.put(`/delivery/orders/${orderId}/${action}`);

      setSuccess(
        action === "accept"
          ? `Order #${orderId} accepted successfully.`
          : `Order #${orderId} rejected successfully.`
      );

      await fetchOrders();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeliveryStatusAction = async (
    orderId,
    action,
    successMessage
  ) => {
    try {
      setActionLoading({ orderId, action });
      setError("");
      setSuccess("");

      await api.put(`/delivery/orders/${orderId}/${action}`);

      setSuccess(`Order #${orderId}: ${successMessage}`);
      await fetchOrders();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  // Day 41: Delivery performance statistics.
  const assignedCount = orders.filter(
    (order) => order.assignmentStatus === "ASSIGNED"
  ).length;

  const rejectedCount = orders.filter(
    (order) => order.assignmentStatus === "REJECTED"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.orderStatus === "DELIVERED"
  );

  const activeOrders = orders.filter(
    (order) =>
      order.assignmentStatus === "ACCEPTED" &&
      !["DELIVERED", "CANCELLED"].includes(order.orderStatus)
  );

  const completedCount = completedOrders.length;
  const activeDeliveryCount = activeOrders.length;

  // Reusable order card for both active and completed history.
  const renderOrderCard = (order) => {
    const assignmentStatus = order.assignmentStatus;
    const orderStatus = order.orderStatus;

    const isAssigned = assignmentStatus === "ASSIGNED";
    const isAccepted = assignmentStatus === "ACCEPTED";

    const isActionLoading = actionLoading?.orderId === order.id;

    const canPickup =
      isAccepted &&
      ![
        "PICKED_UP",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED",
      ].includes(orderStatus);

    return (
      <article className="delivery-order-card" key={order.id}>
        <div className="delivery-order-top">
          <div>
            <span className="delivery-order-label">ORDER</span>
            <h3>#{order.id}</h3>
          </div>

          <div className="delivery-status-group">
            <span
              className={`delivery-status delivery-assignment-${(
                assignmentStatus || "unknown"
              ).toLowerCase()}`}
            >
              {assignmentStatus || "UNKNOWN"}
            </span>

            <span
              className={`delivery-status delivery-order-status-${(
                orderStatus || "unknown"
              ).toLowerCase()}`}
            >
              {orderStatus || "UNKNOWN"}
            </span>
          </div>
        </div>

        <div className="delivery-order-details">
          <div className="delivery-detail-block">
            <h4>Customer Details</h4>

            <p>
              <strong>Name:</strong>{" "}
              {order.customerName || "Not available"}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {order.customerEmail || "Not available"}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {order.customerPhone ? (
                <a href={`tel:${order.customerPhone}`}>
                  {order.customerPhone}
                </a>
              ) : (
                "Not available"
              )}
            </p>
          </div>

          <div className="delivery-detail-block">
            <h4>Delivery Address</h4>

            <p className="delivery-address">
              📍 {order.deliveryAddress || "Not available"}
            </p>

            <h4 className="delivery-restaurant-heading">Restaurant</h4>

            <p>
              {order.restaurantNames?.length
                ? order.restaurantNames.join(", ")
                : "Not available"}
            </p>
          </div>
        </div>

        <div className="delivery-items-section">
          <h4>Order Items</h4>

          {order.items?.length ? (
            <div className="delivery-items-list">
              {order.items.map((item) => (
                <div className="delivery-item" key={item.id}>
                  <div>
                    <strong>{item.foodName}</strong>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong>
                    ₹
                    {Number(
                      item.subtotal ?? item.price * item.quantity
                    ).toFixed(2)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <p>No item details available.</p>
          )}
        </div>

        <div className="delivery-order-footer">
          <div>
            <span>Order Date</span>
            <p>{formatDate(order.orderDate)}</p>
          </div>

          <div className="delivery-total">
            <span>Customer Order Total</span>
            <strong>
              ₹{Number(order.totalAmount || 0).toFixed(2)}
            </strong>
          </div>
        </div>

        {isAssigned && (
          <div className="delivery-actions">
            <button
              type="button"
              className="delivery-accept-button"
              disabled={Boolean(actionLoading)}
              onClick={() => handleAssignmentAction(order.id, "accept")}
            >
              {isActionLoading && actionLoading.action === "accept"
                ? "Accepting..."
                : "✓ Accept Assignment"}
            </button>

            <button
              type="button"
              className="delivery-reject-button"
              disabled={Boolean(actionLoading)}
              onClick={() => handleAssignmentAction(order.id, "reject")}
            >
              {isActionLoading && actionLoading.action === "reject"
                ? "Rejecting..."
                : "✕ Reject Assignment"}
            </button>
          </div>
        )}

        {isAccepted && (
          <div className="delivery-progress-actions">
            {canPickup && (
              <button
                type="button"
                className="delivery-progress-button"
                disabled={Boolean(actionLoading)}
                onClick={() =>
                  handleDeliveryStatusAction(
                    order.id,
                    "pickup",
                    "Order picked up successfully."
                  )
                }
              >
                {isActionLoading && actionLoading.action === "pickup"
                  ? "Updating..."
                  : "📦 Mark as Picked Up"}
              </button>
            )}

            {orderStatus === "PICKED_UP" && (
              <button
                type="button"
                className="delivery-progress-button"
                disabled={Boolean(actionLoading)}
                onClick={() =>
                  handleDeliveryStatusAction(
                    order.id,
                    "out-for-delivery",
                    "Order is now out for delivery."
                  )
                }
              >
                {isActionLoading &&
                actionLoading.action === "out-for-delivery"
                  ? "Updating..."
                  : "🚚 Out for Delivery"}
              </button>
            )}

            {orderStatus === "OUT_FOR_DELIVERY" && (
              <button
                type="button"
                className="delivery-complete-button"
                disabled={Boolean(actionLoading)}
                onClick={() =>
                  handleDeliveryStatusAction(
                    order.id,
                    "delivered",
                    "Order delivered successfully."
                  )
                }
              >
                {isActionLoading && actionLoading.action === "delivered"
                  ? "Updating..."
                  : "✓ Mark as Delivered"}
              </button>
            )}

            {orderStatus === "DELIVERED" && (
              <div className="delivery-completed-message">
                ✓ This order has been delivered successfully.
              </div>
            )}

            {orderStatus === "CANCELLED" && (
              <div className="delivery-rejected-message">
                This order has been cancelled.
              </div>
            )}
          </div>
        )}

        {assignmentStatus === "REJECTED" && (
          <div className="delivery-rejected-message">
            This assignment was rejected. It may appear again if the admin
            reassigns it.
          </div>
        )}
      </article>
    );
  };

  if (loading) {
    return (
      <main className="delivery-page">
        <div className="delivery-loading">
          Loading delivery dashboard...
        </div>
      </main>
    );
  }

  return (
    <main className="delivery-page">
      <section className="delivery-header">
        <div>
          <span className="delivery-eyebrow">
            DELIVERY PARTNER PORTAL
          </span>
          <h1>Delivery Dashboard</h1>
          <p>
            Manage your assigned orders and delivery assignments.
          </p>
        </div>

        <button
          type="button"
          className="delivery-refresh-button"
          onClick={() => {
            fetchOrders();
            fetchPartnerDetails();
          }}
          disabled={Boolean(actionLoading) || availabilityLoading}
        >
          ↻ Refresh Dashboard
        </button>
      </section>

      {error && (
        <div className="delivery-alert delivery-alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div
          className="delivery-alert delivery-alert-success"
          role="status"
        >
          {success}
        </div>
      )}

      <section className="delivery-account-section">
        <div className="delivery-section-heading">
          <h2>My Profile</h2>
          <p>Your delivery partner account information.</p>
        </div>

        {profileLoading ? (
          <div className="delivery-profile-loading">
            Loading profile...
          </div>
        ) : profile ? (
          <div className="delivery-profile-card">
            <div className="delivery-profile-avatar">👤</div>

            <div className="delivery-profile-info">
              <h3>{profile.name || "Delivery Partner"}</h3>
              <span className="delivery-profile-role">
                {profile.role || "DELIVERY_PARTNER"}
              </span>

              <div className="delivery-profile-details">
                <p>
                  <strong>Email:</strong>{" "}
                  {profile.email || "Not available"}
                </p>
                <p>
                  <strong>Phone:</strong>{" "}
                  {profile.phone || "Not available"}
                </p>
                <p>
                  <strong>Partner ID:</strong>{" "}
                  {profile.id ?? "Not available"}
                </p>
              </div>
            </div>

            <div className="delivery-availability-panel">
              <span className="delivery-availability-label">
                DELIVERY AVAILABILITY
              </span>

              <div
                className={`delivery-availability-status ${
                  isAvailable
                    ? "is-available"
                    : isAvailable === false
                      ? "is-unavailable"
                      : "is-unknown"
                }`}
              >
                <span className="delivery-availability-dot" />
                {isAvailable === null
                  ? "Status unavailable"
                  : isAvailable
                    ? "Available"
                    : "Unavailable"}
              </div>

              <p>
                {isAvailable
                  ? "You can receive new delivery assignments."
                  : isAvailable === false
                    ? "You will not receive new delivery assignments."
                    : "Unable to load your availability."}
              </p>

              <button
                type="button"
                className={`delivery-availability-button ${
                  isAvailable ? "set-unavailable" : "set-available"
                }`}
                onClick={handleAvailabilityToggle}
                disabled={
                  availabilityLoading ||
                  isAvailable === null ||
                  Boolean(actionLoading)
                }
              >
                {availabilityLoading
                  ? "Updating..."
                  : isAvailable
                    ? "Go Unavailable"
                    : "Go Available"}
              </button>
            </div>

            <div className="delivery-location-panel">
              <h3>📍 Live Location</h3>

              <p>
                Your location is shared automatically after you pick up
                an order. You can also share your current location manually.
              </p>

              <div
                className={`delivery-location-tracking-status ${
                  automaticTracking
                    ? "tracking-active"
                    : "tracking-inactive"
                }`}
              >
                <span />
                {automaticTracking
                  ? "Automatic GPS tracking is active"
                  : "Automatic GPS tracking is off"}
              </div>

              {trackingMessage && (
                <p className="delivery-location-message" role="status">
                  {trackingMessage}
                </p>
              )}

              {hasActiveDelivery && !automaticTracking && (
                <button
                  type="button"
                  className="delivery-progress-button"
                  onClick={() =>
                    setTrackingRetry((previous) => previous + 1)
                  }
                  disabled={Boolean(actionLoading)}
                >
                  Retry Automatic Tracking
                </button>
              )}

              <button
                type="button"
                className="delivery-progress-button"
                onClick={handleShareLocation}
                disabled={
                  locationLoading ||
                  automaticTracking ||
                  Boolean(actionLoading)
                }
              >
                {locationLoading
                  ? "Getting Location..."
                  : automaticTracking
                    ? "Automatic Tracking Active"
                    : "📍 Share My Live Location"}
              </button>

              {lastLocation && (
                <div className="delivery-location-coordinates">
                  <p>
                    <strong>Latitude:</strong>{" "}
                    {lastLocation.latitude.toFixed(6)}
                  </p>
                  <p>
                    <strong>Longitude:</strong>{" "}
                    {lastLocation.longitude.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="delivery-empty">
            <h3>Profile could not be loaded</h3>
            <p>Please refresh the dashboard and try again.</p>
          </div>
        )}
      </section>

      {/* Day 41: Delivery performance statistics */}
      <section className="delivery-stats">
        <div className="delivery-stat-card">
          <span>Total Assigned Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="delivery-stat-card">
          <span>New Assignments</span>
          <strong>{assignedCount}</strong>
        </div>

        <div className="delivery-stat-card">
          <span>Active Deliveries</span>
          <strong>{activeDeliveryCount}</strong>
        </div>

        <div className="delivery-stat-card">
          <span>Completed Deliveries</span>
          <strong>{completedCount}</strong>
        </div>

        <div className="delivery-stat-card">
          <span>Rejected Assignments</span>
          <strong>{rejectedCount}</strong>
        </div>
      </section>

      {/* Active and pending orders */}
      <section className="delivery-orders-section">
        <div className="delivery-section-heading">
          <div>
            <h2>My Active Orders</h2>
            <p>
              New assignments and orders that still require delivery action.
            </p>
          </div>
        </div>

        {activeOrders.length === 0 && assignedCount === 0 ? (
          <div className="delivery-empty">
            <div className="delivery-empty-icon">📦</div>
            <h3>No Active Orders</h3>
            <p>
              You currently have no new assignments or active deliveries.
            </p>
          </div>
        ) : (
          <div className="delivery-order-list">
            {orders
              .filter(
                (order) =>
                  order.orderStatus !== "DELIVERED" &&
                  order.orderStatus !== "CANCELLED" &&
                  order.assignmentStatus !== "REJECTED"
              )
              .map(renderOrderCard)}
          </div>
        )}
      </section>

      {/* Day 41: Completed delivery history */}
      <section className="delivery-orders-section delivery-history-section">
        <div className="delivery-section-heading">
          <div>
            <h2>Completed Delivery History</h2>
            <p>
              Your successfully delivered orders, sorted by most recent.
            </p>
          </div>
        </div>

        {completedOrders.length === 0 ? (
          <div className="delivery-empty">
            <div className="delivery-empty-icon">✓</div>
            <h3>No Completed Deliveries Yet</h3>
            <p>
              Your completed delivery records will appear here after
              successful deliveries.
            </p>
          </div>
        ) : (
          <div className="delivery-order-list">
            {completedOrders.map(renderOrderCard)}
          </div>
        )}
      </section>

      {/* Rejected assignments */}
      {rejectedCount > 0 && (
        <section className="delivery-orders-section">
          <div className="delivery-section-heading">
            <h2>Rejected Assignments</h2>
            <p>Assignments you previously rejected.</p>
          </div>

          <div className="delivery-order-list">
            {orders
              .filter(
                (order) => order.assignmentStatus === "REJECTED"
              )
              .map(renderOrderCard)}
          </div>
        </section>
      )}
    </main>
  );
}

export default DeliveryDashboard;
