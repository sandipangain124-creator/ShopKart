
import React, { useState } from "react";
import API_URL from "../api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Cart() {
  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    removeProduct,
    clearCart,
    total
  } = useCart();

  const { token } = useAuth();

  const [loading, setLoading] = useState(false);

  async function placeOrder() {
    if (!token) {
      alert("Please login before placing an order.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "${API_URL}/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            items: cart.map(item => ({
              product_id: item.id,
              quantity: item.quantity
            }))
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      alert("Order placed successfully! Order ID: " + data.orderId);

      clearCart();

    } catch (error) {
      alert(error.message);
    }

    setLoading(false);
  }

  return (
    <section className="cart-section">
      <h1>Your Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty!</h2>
          <p>Add some products to start shopping.</p>
        </div>
      ) : (
        <div className="cart-layout">

          <div className="cart-products">
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="cart-details">
                  <h3>{item.name}</h3>
                  <p>₹{item.price}</p>

                  <div className="quantity-controls">
                    <button onClick={() => decreaseQuantity(item.id)}>
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => increaseQuantity(item.id)}>
                      +
                    </button>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeProduct(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <p>Subtotal: ₹{total}</p>
            <p>Delivery: FREE</p>

            <hr />

            <h3>Total: ₹{total}</h3>

            <button
              className="checkout-btn"
              onClick={placeOrder}
              disabled={loading}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </div>

        </div>
      )}
    </section>
  );
}

export default Cart;
