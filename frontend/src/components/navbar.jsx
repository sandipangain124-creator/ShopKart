
import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Navbar({ searchTerm, setSearchTerm }) {

  const { cartCount } = useCart();
  const { user, logout } = useAuth();

  return (
    <>
      <nav className="navbar">

        <Link to="/" className="logo">
          ShopKart<span>.</span>
        </Link>

        <div className="location">
          <small>Deliver to</small>
          <strong>India</strong>
        </div>

        <div className="search">

          <select>
            <option>All</option>
            <option>Electronics</option>
            <option>Fashion</option>
            <option>Books</option>
          </select>

          <input
              type="text"
              placeholder="Search ShopKart..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
/>

          <button>🔍</button>

        </div>

        <div className="nav-links">

          <div>
  {user ? (
    <>
      <small>Hello, {user.name}</small>
      <Link to="/account">
      {user.role === "admin" ? "My Account (Admin)" : "My Account"}
</Link>
    <Link to="/orders">
  My Orders
</Link>
      <button onClick={logout}>Logout</button>
    </>
  ) : (
    <>
      <small>Hello, sign in</small>
      <Link to="/login">Login</Link>
      {" | "}
      <Link to="/register">Register</Link>
    </>
  )}
</div>

          <div>
            <small>Returns</small>
            <strong>& Orders</strong>
          </div>

          <Link to="/cart" className="cart">
            🛒 Cart ({cartCount})
          </Link>

        </div>

      </nav>

      <div className="sub-navbar">
        <span>☰ All</span>
        <span>Today's Deals</span>
        <span>Electronics</span>
        <span>Fashion</span>
        <span>Home & Kitchen</span>
        <span>Books</span>
      </div>
    </>
  );
}

export default Navbar;
