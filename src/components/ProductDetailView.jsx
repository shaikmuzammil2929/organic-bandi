import { useState } from 'react';
import {
  Heart,
  Leaf,
  Minus,
  Plus,
  Sprout,
  Wheat,
  PackageCheck,
  ClipboardList,
  ChevronUp,
  ChevronDown,
  ShoppingCart,
} from 'lucide-react';
import { PRODUCTS } from '../data/mockData';

export default function ProductDetailView({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
  onViewAll,
}) {
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [specsOpen, setSpecsOpen] = useState(true);

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 6);

  const renderHighlightIcon = (type) => {
    switch (type) {
      case 'grain':
        return <Wheat size={24} color="#C98A2C" />;
      case 'sprout':
        return <Sprout size={24} color="#3B7A1E" />;
      case 'pack':
        return <PackageCheck size={24} color="#7A561E" />;
      default:
        return <Leaf size={24} color="#3B7A1E" />;
    }
  };

  return (
    <div className="pd-page">
      {/* Main Hero Image Card */}
      <div className="pd-hero-card">
        <span className="pd-organic-pill">
          <Leaf size={12} fill="#3b7a1e" color="#3b7a1e" />
          Organic
        </span>
        <button
          type="button"
          className="pd-heart-btn"
          onClick={() => onToggleWishlist(product.id)}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={21}
            color={isWishlisted ? '#e52521' : '#3d3830'}
            fill={isWishlisted ? '#e52521' : 'none'}
          />
        </button>
        <img
          src={gallery[activeImgIdx] || product.image}
          alt={product.name}
          className="pd-main-img"
        />
      </div>

      {/* 4-Thumbnail Gallery + Dots */}
      <div className="pd-thumb-row">
        {gallery.map((imgSrc, idx) => (
          <button
            key={idx}
            type="button"
            className={`pd-thumb-btn ${activeImgIdx === idx ? 'active' : ''}`}
            onClick={() => setActiveImgIdx(idx)}
          >
            <img src={imgSrc} alt={`${product.name} view ${idx + 1}`} />
          </button>
        ))}
      </div>

      <div className="pd-dots-row" aria-hidden="true">
        {gallery.map((_, idx) => (
          <span key={idx} className={`pd-dot ${activeImgIdx === idx ? 'active' : ''}`} />
        ))}
      </div>

      {/* Title, Weight, Price & Quantity */}
      <div className="pd-info-section">
        <h1 className="pd-title">{product.name}</h1>
        <div className="pd-weight">{product.weight}</div>

        <div className="pd-price-qty-row">
          <div className="pd-price-group">
            <span className="pd-price">₹{product.price}</span>
            <span className="pd-mrp">₹{product.mrp}</span>
            <span className="discount-pill">{product.discount}</span>
          </div>

          <div className="pd-qty-box">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <Minus size={15} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Increase quantity"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* About this product */}
      <div className="pd-about-section">
        <div className="pd-sub-heading">
          <Leaf size={16} fill="#3b7a1e" color="#3b7a1e" />
          <span>About this product</span>
        </div>
        <p className="pd-about-text">{product.about}</p>
      </div>

      {/* 3 Highlight Cards */}
      <div className="pd-highlights-grid">
        {(product.highlights || []).map((hl, idx) => (
          <div key={idx} className="pd-highlight-card">
            <div className="pd-hl-icon">{renderHighlightIcon(hl.icon)}</div>
            <div className="pd-hl-title">{hl.title}</div>
            <div className="pd-hl-desc">{hl.desc}</div>
          </div>
        ))}
      </div>

      {/* Collapsible Product Specifications */}
      <div className="pd-specs-card">
        <button
          type="button"
          className="pd-specs-header"
          onClick={() => setSpecsOpen((v) => !v)}
        >
          <span className="pd-specs-title-wrap">
            <ClipboardList size={17} color="#3b7a1e" />
            <span>Product Specifications</span>
          </span>
          {specsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {specsOpen && (
          <div className="pd-specs-body">
            {Object.entries(product.specs || {}).map(([key, val]) => (
              <div key={key} className="pd-spec-row">
                <span className="pd-spec-key">{key}</span>
                <span className="pd-spec-colon">:</span>
                <span className="pd-spec-val">{val}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* From Farm to Your Plate */}
      <div className="pd-farm-section">
        <div className="pd-sub-heading">
          <Leaf size={16} fill="#3b7a1e" color="#3b7a1e" />
          <span>From Farm to Your Plate</span>
        </div>
        <div className="pd-farm-card">
          <div className="pd-farm-imgs">
            <img src="/images/banner-green.png" alt="Organic Farm" className="pd-farm-img-left" />
            <img src={product.image} alt={product.name} className="pd-farm-img-right" />
          </div>
          <p className="pd-farm-caption">
            Sustainably cultivated on organic farms and carefully packed to bring you pure,
            wholesome nutrition from farm to your plate.
          </p>
        </div>
      </div>

      {/* You May Also Like */}
      <div className="pd-related-section">
        <div className="section-header" style={{ marginBottom: 8 }}>
          <div className="pd-sub-heading" style={{ marginBottom: 0 }}>
            <Leaf size={16} fill="#3b7a1e" color="#3b7a1e" />
            <span>You May Also Like</span>
          </div>
          <button type="button" className="view-all-btn" onClick={onViewAll}>
            View All &gt;
          </button>
        </div>

        <div className="pd-related-scroll">
          {related.map((item) => (
            <div key={item.id} className="pd-rel-card">
              <div
                className="pd-rel-click"
                onClick={() => onSelectProduct(item)}
                role="button"
                tabIndex={0}
              >
                <span className="organic-badge" style={{ marginBottom: 4 }}>
                  <Leaf size={9} fill="#3b7a1e" color="#3b7a1e" /> Organic
                </span>
                <img src={item.image} alt={item.name} className="pd-rel-img" />
                <div className="pd-rel-name">{item.name}</div>
                <div className="pd-rel-weight">{item.weight}</div>
              </div>
              <div className="pd-rel-bottom">
                <span className="pd-rel-price">₹{item.price}</span>
                <button
                  type="button"
                  className="pd-rel-add"
                  onClick={() => onAddToCart(item, 1)}
                >
                  <ShoppingCart size={11} /> Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Bar: Add to Cart + Buy Now */}
      <div className="pd-action-bar">
        <button
          type="button"
          className="pd-add-btn"
          onClick={() => onAddToCart(product, qty)}
        >
          <ShoppingCart size={16} /> Add to Cart
        </button>
        <button
          type="button"
          className="pd-buy-btn"
          onClick={() => onBuyNow(product, qty)}
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}
