
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API_URL from "../api";

function OrderHistory() {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  async function cancelOrder(orderId) {
  const confirmCancel = window.confirm(
    "Are you sure you want to cancel this order?"
  );

  if (!confirmCancel) return;

  try {
    const response = await fetch(
      `${API_URL}/api/orders/${orderId}/cancel`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    setMessage("Order cancelled successfully!");

    // Refresh order history
    window.location.reload();

  } catch (error) {
    setMessage(error.message);
  }
}

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch(
          "${API_URL}/api/orders",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load orders");
        }

        setOrders(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [token]);

  if (loading) {
    return <h2>Loading orders...</h2>;
  }

  if (!token) {
    return <h2>Please login to view your orders.</h2>;
  }

  if (orders.length === 0) {
    return (
      <div>
        <h1>My Orders</h1>
        {message && <p>{message}</p>}
        <h3>You haven't placed any orders yet.</h3>
      </div>
    );
  }

  return (
    <div className="order-history">
      <h1>My Orders</h1>

      {orders.map((order) => (
        <div className="order-card" key={order.order_id}>
          <h3>Order #{order.order_id}</h3>

          <p>Product: {order.product_name}</p>
          <p>Price: ₹{order.price}</p>
          <p>Quantity: {order.quantity}</p>
          <p>Total: ₹{order.total_amount}</p>
          <p>Status: {order.status}</p>
          {order.status === "Placed" && (
  <button onClick={() => cancelOrder(order.order_id)}>
    Cancel Order
  </button>
)}
          <p>
            Date: {new Date(order.order_date).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
}

export default OrderHistory;
