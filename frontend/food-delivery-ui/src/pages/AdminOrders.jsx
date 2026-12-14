
import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminOrders.css";

const statuses = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED"
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/orders");
      setOrders(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      await api.put(`/orders/${orderId}/status`, {
        status: newStatus
      });

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders =
    filter === "ALL"
      ? orders
      : orders.filter((order) => order.status === filter);

  if (loading) {
    return <div className="admin-orders-page">Loading orders...</div>;
  }

  return (
    <div className="admin-orders-page">
      <h2>Admin Order Management</h2>

      <div className="admin-orders-summary">
        <div>
          <h3>{orders.length}</h3>
          <p>Total Orders</p>
        </div>
        <div>
          <h3>{orders.filter(o => o.status === "PENDING").length}</h3>
          <p>Pending Orders</p>
        </div>
        <div>
          <h3>{orders.filter(o => o.status === "DELIVERED").length}</h3>
          <p>Delivered Orders</p>
        </div>
      </div>

      {error && <p className="admin-orders-error">{error}</p>}

      <div className="admin-orders-filter">
        <label htmlFor="order-status-filter">Filter by status:</label>
        <select
          id="order-status-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <p className="admin-orders-empty">No orders found.</p>
      ) : (
        <div className="admin-orders-list">
          {filteredOrders.map((order) => (
            <div className="admin-order-card" key={order.id}>
              <div className="admin-order-header">
                <h3>Order #{order.id}</h3>
                <span className={`order-status ${order.status.toLowerCase()}`}>
                  {order.status.replaceAll("_", " ")}
                </span>
              </div>

              <div className="admin-order-customer">
                <h4>Customer Details</h4>
                <p><strong>Name:</strong> {order.customerName}</p>
                <p><strong>Email:</strong> {order.customerEmail}</p>
                <p><strong>Phone:</strong> {order.customerPhone}</p>
                <p><strong>Address:</strong> {order.deliveryAddress}</p>
                <p>
                  <strong>Order Date:</strong>{" "}
                  {new Date(order.orderDate).toLocaleString()}
                </p>
              </div>

              <div className="admin-order-items">
                <h4>Ordered Items</h4>
                {order.items.map((item) => (
                  <div className="admin-order-item" key={item.id}>
                    <span>
                      {item.foodName} × {item.quantity}
                    </span>
                    <span>₹{Number(item.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="admin-order-footer">
                <h3>
                  Total: ₹{Number(order.totalAmount).toFixed(2)}
                </h3>

                <div className="admin-order-status-control">
                  <label htmlFor={`status-${order.id}`}>
                    Update Status:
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
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                  </select>
                  {updatingId === order.id && <span>Updating...</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
