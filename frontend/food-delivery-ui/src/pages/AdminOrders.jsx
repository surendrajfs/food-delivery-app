
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./AdminOrders.css";

const statuses = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const formatStatus = (status = "") =>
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

// Correct backend property name
const getAssignmentStatus = (order) =>
  order.deliveryAssignmentStatus || "NOT_ASSIGNED";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [selectedPartnerIds, setSelectedPartnerIds] = useState({});

  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [assigningId, setAssigningId] = useState(null);

  const fetchOrders = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccess("");

      const [ordersResponse, partnersResponse] = await Promise.all([
        api.get("/admin/orders"),
        api.get("/admin/orders/delivery-partners"),
      ]);

      const fetchedOrders = ordersResponse.data || [];
      const fetchedPartners = partnersResponse.data || [];

      setOrders(fetchedOrders);
      setDeliveryPartners(fetchedPartners);

      // Keep selected partner IDs synchronized with backend data.
      setSelectedPartnerIds((previous) => {
        const updated = { ...previous };

        fetchedOrders.forEach((order) => {
          if (order.deliveryPartnerId) {
            updated[order.id] = String(order.deliveryPartnerId);
          } else if (updated[order.id] === undefined) {
            updated[order.id] = "";
          }
        });

        return updated;
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load orders or delivery partners. Please try again."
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

      setSuccess(
        `Order #${orderId} updated to ${formatStatus(newStatus)}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const assignDeliveryPartner = async (order) => {
    const partnerId = selectedPartnerIds[order.id];

    if (!partnerId) {
      setError("Please select a delivery partner first.");
      return;
    }

    try {
      setAssigningId(order.id);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/admin/orders/${order.id}/assign`,
        {
          deliveryPartnerId: Number(partnerId),
        }
      );

      const updatedOrder = response.data;

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.id === order.id ? updatedOrder : item
        )
      );

      setSelectedPartnerIds((previous) => ({
        ...previous,
        [order.id]: String(updatedOrder.deliveryPartnerId || partnerId),
      }));

      setSuccess(
        `Delivery partner assigned successfully to Order #${order.id}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to assign delivery partner. Please try again."
      );
    } finally {
      setAssigningId(null);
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
        (order.customerEmail || "").toLowerCase().includes(searchText) ||
        (order.deliveryPartnerName || "").toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [orders, filter, search]);

  const pendingCount = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const preparingCount = orders.filter(
    (order) =>
      order.status === "PREPARING" ||
      order.status === "PICKED_UP" ||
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
        <div className="admin-orders-alert error" role="alert">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="admin-orders-alert success" role="status">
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
            <p>
              Review orders, update statuses and assign delivery partners.
            </p>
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
              placeholder="Search order ID, customer or partner..."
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
            {filteredOrders.map((order) => {
              const assignmentStatus = getAssignmentStatus(order);
              const isAssigned = Boolean(order.deliveryPartnerId);

              const canAssign =
                !["ACCEPTED", "PENDING"].includes(assignmentStatus) &&
                order.status !== "CANCELLED" &&
                order.status !== "DELIVERED";

              return (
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

                  <section className="admin-order-assignment">
                    <div className="admin-assignment-heading">
                      <div>
                        <h4>Delivery Partner Assignment</h4>
                        <p>
                          {isAssigned
                            ? "A delivery partner is associated with this order."
                            : "No delivery partner has been assigned yet."}
                        </p>
                      </div>

                      <span
                        className={`assignment-status ${assignmentStatus.toLowerCase()}`}
                      >
                        {formatStatus(assignmentStatus)}
                      </span>
                    </div>

                    {isAssigned && (
                      <div className="admin-assigned-partner">
                        <strong>
                          🚚 {order.deliveryPartnerName || "Delivery Partner"}
                        </strong>
                        <span>{order.deliveryPartnerEmail || ""}</span>
                      </div>
                    )}

                    {canAssign && (
                      <div className="admin-assignment-controls">
                        <select
                          aria-label={`Select delivery partner for order ${order.id}`}
                          value={selectedPartnerIds[order.id] || ""}
                          onChange={(e) =>
                            setSelectedPartnerIds((previous) => ({
                              ...previous,
                              [order.id]: e.target.value,
                            }))
                          }
                          disabled={
                            assigningId === order.id ||
                            deliveryPartners.length === 0
                          }
                        >
                          <option value="">Select Delivery Partner</option>

                          {deliveryPartners.map((partner) => (
                            <option
                              key={partner.id}
                              value={String(partner.id)}
                            >
                              {partner.name} — {partner.email}
                            </option>
                          ))}
                        </select>

                        <button
                          className="admin-assign-button"
                          onClick={() => assignDeliveryPartner(order)}
                          disabled={
                            assigningId === order.id ||
                            !selectedPartnerIds[order.id] ||
                            deliveryPartners.length === 0
                          }
                        >
                          {assigningId === order.id
                            ? "Assigning..."
                            : isAssigned
                              ? "Reassign Partner"
                              : "Assign Partner"}
                        </button>
                      </div>
                    )}

                    {assignmentStatus === "ACCEPTED" && (
                      <p className="admin-assignment-note">
                        ✓ Delivery partner has accepted this assignment.
                      </p>
                    )}

                    {assignmentStatus === "PENDING" && (
                      <p className="admin-assignment-note">
                        Waiting for the delivery partner to respond.
                      </p>
                    )}

                    {assignmentStatus === "REJECTED" && (
                      <p className="admin-assignment-note rejected">
                        The previous delivery partner rejected this assignment.
                        You can assign another partner.
                      </p>
                    )}

                    {deliveryPartners.length === 0 && canAssign && (
                      <p className="admin-assignment-note rejected">
                        No delivery partners are registered yet.
                      </p>
                    )}
                  </section>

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
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminOrders;
