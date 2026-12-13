import { useParams, Link } from "react-router-dom";
import products from "../data/products";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const product = products.find(
    (item) => item.id === Number(id)
  );

  if (!product) {
    return (
      <div className="not-found">
        <h2>Product not found!</h2>
        <Link to="/">Go back to ShopKart</Link>
      </div>
    );
  }

  return (
    <div className="product-details">
      <img src={product.image} alt={product.name} />

      <div className="product-info">
        <h1>{product.name}</h1>

        <p className="rating">
          ⭐ {product.rating} / 5
        </p>

        <h2>₹{product.price}</h2>

        <p className="category">
          Category: {product.category}
        </p>

        <p>{product.description}</p>

        <button onClick={() => addToCart(product)}>
          Add to Cart
        </button>

        <br />
        <br />

        <Link to="/">← Continue Shopping</Link>
      </div>
    </div>
  );
}

export default ProductDetails;