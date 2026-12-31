import { Heart, Leaf, ShoppingCart } from 'lucide-react';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onSelect,
}) {
  const handleOpen = () => {
    const fn = onSelectProduct || onSelect;
    if (fn) fn(product);
  };
  return (
    <div
      className="product-card"
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
      role="button"
      tabIndex={0}
    >
      <div className="product-card-top">
        <span className="organic-badge">
          <Leaf size={10} fill="#795548" color="#795548" />
          Organic
        </span>
        <button
          type="button"
          className="wishlist-btn"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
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
        <img src={product.image} alt={product.name} className="product-img" loading="lazy" decoding="async" />
      </div>

      <div className="product-name">{product.name}</div>
      <div className="product-weight">{product.weight}</div>

      <div className="product-price-row">
        <span className="product-price">₹{product.price}</span>
        <span className="product-mrp">₹{product.mrp}</span>
        <span className="discount-pill">{product.discount}</span>
      </div>

      <button
        type="button"
        className="add-cart-btn"
        onClick={(e) => {
          e.stopPropagation();
          onAddToCart(product);
        }}
      >
        <ShoppingCart size={14} />
        Add to Cart
      </button>
    </div>
  );
}
