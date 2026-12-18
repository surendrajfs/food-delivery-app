
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./AdminOrders.css";

const statuses = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const formatStatus = (status) =>
  status.replaceAll("_", " ");

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? "Date unavailable"
    : parsedDate.toLocaleString("en-IN");
};

const formatPrice = (amount) =>
  `₹${Number(amount || 0).toFixed(2)}`;

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccess("");

      const response = await api.get("/admin/orders");
      setOrders(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load orders. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setSuccess("");

      await api.put(`/orders/${orderId}/status`, {
        status: newStatus,
      });

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      setSuccess(`Order #${orderId} updated to ${formatStatus(newStatus)}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        filter === "ALL" || order.status === filter;

      const matchesSearch =
        !searchText ||
        String(order.id).includes(searchText) ||
        (order.customerName || "").toLowerCase().includes(searchText) ||
        (order.customerEmail || "").toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [orders, filter, search]);

  const pendingCount = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const preparingCount = orders.filter(
    (order) =>
      order.status === "PREPARING" ||
      order.status === "OUT_FOR_DELIVERY"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  if (loading) {
    return (
      <div className="admin-orders-page">
        <div className="admin-orders-loading">
          <div className="admin-orders-spinner"></div>
          <p>Loading order management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-orders-page">
      <header className="admin-orders-hero">
        <div>
          <span className="admin-orders-eyebrow">
            FOODIEEXPRESS ADMIN
          </span>
          <h1>Order Management</h1>
          <p>
            Monitor customer orders and manage their delivery progress.
          </p>
        </div>

        <div className="admin-orders-hero-icon">📦</div>
      </header>

      {error && (
        <div className="admin-orders-alert error">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="admin-orders-alert success">
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Dismiss message">
            ×
          </button>
        </div>
      )}

      <section className="admin-orders-summary">
        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon total">📋</div>
          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon pending">⏳</div>
          <div>
            <p>Pending Orders</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon preparing">🚚</div>
          <div>
            <p>In Progress</p>
            <h2>{preparingCount}</h2>
          </div>
        </div>

        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon delivered">✓</div>
          <div>
            <p>Delivered</p>
            <h2>{deliveredCount}</h2>
          </div>
        </div>
      </section>

      <section className="admin-orders-management">
        <div className="admin-orders-section-heading">
          <div>
            <h2>Customer Orders</h2>
            <p>Review orders and update their current status.</p>
          </div>

          <button
            className="admin-orders-refresh"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
          >
            <span>{refreshing ? "↻" : "⟳"}</span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="admin-orders-toolbar">
          <div className="admin-orders-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search order ID, customer name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search orders"
            />
          </div>

          <div className="admin-orders-filter">
            <label htmlFor="order-status-filter">Status</label>
            <select
              id="order-status-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL" ? "All Orders" : formatStatus(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-orders-results">
          Showing <strong>{filteredOrders.length}</strong> of{" "}
          <strong>{orders.length}</strong> orders
        </div>

        {filteredOrders.length === 0 ? (
          <div className="admin-orders-empty">
            <span>📭</span>
            <h3>No orders found</h3>
            <p>
              {search || filter !== "ALL"
                ? "Try changing your search or status filter."
                : "Customer orders will appear here when available."}
            </p>

            {(search || filter !== "ALL") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("ALL");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="admin-orders-list">
            {filteredOrders.map((order) => (
              <article className="admin-order-card" key={order.id}>
                <div className="admin-order-header">
                  <div>
                    <span className="admin-order-number">
                      ORDER #{order.id}
                    </span>
                    <p className="admin-order-date">
                      {formatDate(order.orderDate)}
                    </p>
                  </div>

                  <span
                    className={`order-status ${order.status.toLowerCase()}`}
                  >
                    {formatStatus(order.status)}
                  </span>
                </div>

                <div className="admin-order-details-grid">
                  <section className="admin-order-customer">
                    <h4>Customer Details</h4>

                    <p>
                      <strong>👤 Name</strong>
                      <span>{order.customerName || "Not provided"}</span>
                    </p>

                    <p>
                      <strong>✉ Email</strong>
                      <span>{order.customerEmail || "Not provided"}</span>
                    </p>

                    <p>
                      <strong>☎ Phone</strong>
                      <span>{order.customerPhone || "Not provided"}</span>
                    </p>

                    <p>
                      <strong>📍 Address</strong>
                      <span>{order.deliveryAddress || "Not provided"}</span>
                    </p>
                  </section>

                  <section className="admin-order-items">
                    <h4>Ordered Items</h4>

                    {order.items?.map((item) => (
                      <div className="admin-order-item" key={item.id}>
                        <span>
                          <strong>{item.foodName}</strong>
                          <small>Qty: {item.quantity}</small>
                        </span>

                        <strong>{formatPrice(item.subtotal)}</strong>
                      </div>
                    ))}
                  </section>
                </div>

                <div className="admin-order-footer">
                  <div className="admin-order-total">
                    <span>Order Total</span>
                    <strong>{formatPrice(order.totalAmount)}</strong>
                  </div>

                  <div className="admin-order-status-control">
                    <label htmlFor={`status-${order.id}`}>
                      Update Order Status
                    </label>

                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value)
                      }
                    >
                      {statuses
                        .filter((status) => status !== "ALL")
                        .map((status) => (
                          <option key={status} value={status}>
                            {formatStatus(status)}
                          </option>
                        ))}
                    </select>

                    {updatingId === order.id && (
                      <span className="admin-order-updating">
                        Updating...
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminOrders;
