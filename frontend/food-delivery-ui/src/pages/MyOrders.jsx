
import { useEffect, useState } from "react";
import api from "../services/api";
import "./MyOrders.css";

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
      <h1>My Orders</h1>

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

                <span className={`order-status ${order.status?.toLowerCase()}`}>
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
