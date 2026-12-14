import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import { useState, useEffect } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Account from "./pages/Account";
import OrderHistory from "./pages/OrderHistory";
import API_URL from "./api";
import Navbar from "./components/navbar";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import { useCart } from "./context/CartContext";

import "./App.css";

function Home({ searchTerm }) {
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Electronics", "Fashion"];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (searchTerm.trim()) {
          params.append("search", searchTerm.trim());
        }

        if (selectedCategory !== "All") {
          params.append("category", selectedCategory);
        }

        const response = await fetch(
          `${API_URL}/api/products?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm, selectedCategory]);

  return (
    <div>

      {/* Hero Section */}

      <div className="hero">

        <div className="hero-content">

          <span className="hero-tag">
            YOUR ONE-STOP SHOPPING DESTINATION
          </span>

          <h1>
            Discover Amazing
            <br />
            Products at <span>Best Prices.</span>
          </h1>

          <p>
            Explore the latest electronics, fashion and everyday
            essentials. Great products, amazing deals, just for you.
          </p>

          <Link to="/product/1" className="hero-btn">
            Shop Now →
          </Link>

        </div>

        <div className="hero-image">

          <img
            src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"
            alt="Premium wireless headphones"
          />

        </div>

      </div>

      {/* Category Filters */}

      <div className="category-filter">

        {categories.map((category) => (
          <button
            key={category}
            className={
              selectedCategory === category ? "active" : ""
            }
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}

      </div>

      {/* Products Section */}

      <h2 className="section-title">Our Products</h2>

      {loading && <h3>Loading products...</h3>}

      {error && <h3>{error}</h3>}

      {!loading && !error && (
        <div className="products">

          {products.length > 0 ? (

            products.map((product) => (

              <div className="product-card" key={product.id}>

                <Link
                  to={`/product/${product.id}`}
                  className="product-link"
                >
                  <img src={product.image} alt={product.name} />

                  <h3>{product.name}</h3>
                </Link>

                <p>⭐ {product.rating} / 5</p>

                <h3>₹{product.price}</h3>

                <button onClick={() => addToCart(product)}>
                  Add to Cart
                </button>

                <Link
                  to={`/product/${product.id}`}
                  className="view-details"
                >
                  View Details
                </Link>

              </div>

            ))

          ) : (

            <p className="no-products">
              No products found. Try another search.
            </p>

          )}

        </div>
      )}

    </div>
  );
}

function App() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <>
      <Navbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      <Routes>
        <Route path="/admin" element={<Admin />} />

        <Route
          path="/"
          element={<Home searchTerm={searchTerm} />}
        />
        <Route path="/orders" element={<OrderHistory />} />

        <Route path="/cart" element={<Cart />} />

        <Route
          path="/product/:id"
          element={<ProductDetails />}
        />
        <Route path="/account" element={<Account />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

      </Routes>
    </>
  );
}

export default App;
