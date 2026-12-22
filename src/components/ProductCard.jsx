import { Heart, Leaf, ShoppingCart } from 'lucide-react';

export default function ProductCard({ product, isWishlisted, onToggleWishlist, onAddToCart }) {
  return (
    <div className="product-card">
      <div className="product-card-top">
        <span className="organic-badge">
          <Leaf size={10} fill="#3b7a1e" color="#3b7a1e" />
          Organic
        </span>
        <button
          className="wishlist-btn"
          onClick={() => onToggleWishlist(product.id)}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={16}
            color={isWishlisted ? '#e52521' : '#3d3830'}
            fill={isWishlisted ? '#e52521' : 'none'}
          />
        </button>
      </div>

      <div className="product-img-box">
        <img src={product.image} alt={product.name} className="product-img" loading="lazy" />
      </div>

      <div className="product-name">{product.name}</div>
      <div className="product-weight">{product.weight}</div>

      <div className="product-price-row">
        <span className="product-price">₹{product.price}</span>
        <span className="product-mrp">₹{product.mrp}</span>
        <span className="discount-pill">{product.discount}</span>
      </div>

      <button className="add-cart-btn" onClick={() => onAddToCart(product)}>
        <ShoppingCart size={14} />
        Add to Cart
      </button>
    </div>
  );
}
