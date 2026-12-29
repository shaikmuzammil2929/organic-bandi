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
  Scale,
  Check,
} from 'lucide-react';
import { PRODUCTS } from '../data/mockData';

export function getWeightVariants(product) {
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.map((v, idx) => {
      const p = Number(v.price) || Number(product.price) || 100;
      const m = Number(v.mrp) || Math.round(p * 1.15);
      const disc = m > p ? `${Math.round(((m - p) / m) * 100)}% OFF` : '';
      return {
        key: String(v.key || v.label || `var-${idx}`).toLowerCase().replace(/\s+/g, ''),
        label: v.label || v.key || `Option ${idx + 1}`,
        price: p,
        mrp: m,
        sku: v.sku || product.sku || '',
        stock: v.stock !== undefined ? Number(v.stock) : Number(product.stock ?? 50),
        discount: v.discount || disc,
      };
    });
  }

  const basePrice = Number(product.price) || 180;
  const baseMrp = Number(product.mrp) || Math.round(basePrice * 1.2);
  const ratio50g = 0.1;
  const ratio500g = 0.55;

  const p50 = Math.max(15, Math.round(basePrice * ratio50g));
  const m50 = Math.max(p50 + 5, Math.round(baseMrp * ratio50g));

  const p500 = Math.max(40, Math.round(basePrice * ratio500g));
  const m500 = Math.max(p500 + 10, Math.round(baseMrp * ratio500g));

  const p5kg = Math.round(basePrice * 4.5);
  const m5kg = Math.round(baseMrp * 5);

  return [
    { key: '50g', label: '50 Grams', price: p50, mrp: m50, discount: `${Math.round(((m50 - p50) / m50) * 100)}% OFF` },
    { key: '500g', label: '500 Grams', price: p500, mrp: m500, discount: `${Math.round(((m500 - p500) / m500) * 100)}% OFF` },
    { key: '1kg', label: '1 KG', price: basePrice, mrp: baseMrp, discount: product.discount || `${Math.round(((baseMrp - basePrice) / baseMrp) * 100)}% OFF` },
    { key: '5kg', label: '5 KG', price: p5kg, mrp: m5kg, discount: `${Math.round(((m5kg - p5kg) / m5kg) * 100)}% OFF` },
  ];
}

export default function ProductDetailView({
  product,
  products = PRODUCTS,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onAddMultipleToCart,
  onBuyNow,
  onSelectProduct,
  onViewAll,
}) {
  const gallery = product.images?.length
    ? product.images
    : product.gallery?.length
      ? product.gallery
      : [product.image];
  const variants = getWeightVariants(product);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedWeightKey, setSelectedWeightKey] = useState(
    variants.find((v) => v.key === '1kg')?.key || variants[0]?.key || '1kg'
  );
  const [qty, setQty] = useState(1);
  const [specsOpen, setSpecsOpen] = useState(true);

  const activeVariant = variants.find((v) => v.key === selectedWeightKey) || variants[0];

  const livePool = (products?.length ? products : PRODUCTS).filter((p) => p.active !== false && p.id !== product.id);
  const multiCandidates = livePool.slice(0, 4);
  const [multiSelections, setMultiSelections] = useState(() => {
    const init = {};
    multiCandidates.forEach((p, idx) => {
      init[p.id] = {
        checked: idx === 0,
        weightKey: '500g',
        qty: 1,
      };
    });
    return init;
  });

  const toggleMultiCheck = (id) => {
    setMultiSelections((prev) => ({
      ...prev,
      [id]: { ...prev[id], checked: !prev[id].checked },
    }));
  };

  const setMultiWeight = (id, weightKey) => {
    setMultiSelections((prev) => ({
      ...prev,
      [id]: { ...prev[id], weightKey },
    }));
  };

  const setMultiQty = (id, delta) => {
    setMultiSelections((prev) => ({
      ...prev,
      [id]: { ...prev[id], qty: Math.max(1, prev[id].qty + delta) },
    }));
  };

  const multiItemsWithTotals = multiCandidates.map((p) => {
    const sel = multiSelections[p.id] || { checked: false, weightKey: '1kg', qty: 1 };
    const vList = getWeightVariants(p);
    const v = vList.find((x) => x.key === sel.weightKey) || vList[2];
    return {
      product: p,
      variant: v,
      variants: vList,
      checked: sel.checked,
      qty: sel.qty,
      lineTotal: v.price * sel.qty,
    };
  });

  const selectedMultiItems = multiItemsWithTotals.filter((m) => m.checked);
  const multiCombinedTotal = selectedMultiItems.reduce((s, m) => s + m.lineTotal, 0);

  const related = livePool.slice(0, 6);

  const renderHighlightIcon = (type) => {
    switch (type) {
      case 'grain':
        return <Wheat size={24} color="#C98A2C" />;
      case 'sprout':
        return <Sprout size={24} color="#3B7A1E" />;
      case 'pack':
        return <PackageCheck size={24} color="#3B7A1E" />;
      default:
        return <Leaf size={24} color="#3B7A1E" />;
    }
  };

  const variantProduct = {
    ...product,
    weight: activeVariant.label,
    price: activeVariant.price,
    mrp: activeVariant.mrp,
    discount: activeVariant.discount,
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

      {/* Title, Dynamic Price & Quantity */}
      <div className="pd-info-section">
        <h1 className="pd-title">{product.name}</h1>
        <div className="pd-weight">
          {product.brand || 'Organic Bandi'} &bull; SKU: {activeVariant.sku || product.sku || product.id.toUpperCase()} &bull;{' '}
          {(activeVariant.stock ?? product.stock ?? 50) > 0 ? `In Stock (${activeVariant.stock ?? product.stock ?? 50})` : 'Out of Stock'}
        </div>
        {product.description && (
          <p style={{ fontSize: '12.5px', color: '#4d5d43', margin: '6px 0 10px', lineHeight: 1.45 }}>
            {product.description}
          </p>
        )}

        <div className="pd-price-qty-row">
          <div className="pd-price-group">
            <span className="pd-price">₹{activeVariant.price}</span>
            <span className="pd-mrp">₹{activeVariant.mrp}</span>
            <span className="discount-pill">{activeVariant.discount}</span>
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

      {/* Select Weight Variants: 50 Grams, 500 Grams, 1 KG */}
      <div className="pd-weight-section">
        <div className="pd-sub-heading">
          <Scale size={16} color="#3b7a1e" />
          <span>Select Weight</span>
        </div>
        <div className="pd-weight-grid">
          {variants.map((v) => {
            const isSel = v.key === selectedWeightKey;
            return (
              <button
                key={v.key}
                type="button"
                className={`pd-weight-card ${isSel ? 'active' : ''}`}
                onClick={() => setSelectedWeightKey(v.key)}
              >
                <span className="pd-weight-disc">{v.discount}</span>
                <span className="pd-weight-lbl">{v.label}</span>
                <span className="pd-weight-price">₹{v.price}</span>
                <span className="pd-weight-mrp">₹{v.mrp}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Bar: Add to Cart + Buy Now */}
      <div className="pd-action-bar" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className="pd-add-btn"
          onClick={() => onAddToCart(variantProduct, qty)}
        >
          <ShoppingCart size={16} /> Add to Cart &bull; ₹{activeVariant.price * qty}
        </button>
        <button
          type="button"
          className="pd-buy-btn"
          onClick={() => onBuyNow(variantProduct, qty)}
        >
          Buy Now
        </button>
      </div>

      {/* Multiple Products Selection */}
      <div className="pd-multi-card">
        <div className="pd-sub-heading">
          <ShoppingCart size={16} color="#3b7a1e" />
          <span>Multiple Products Selection</span>
        </div>
        <p className="pd-multi-sub">
          Select multiple organic items, pick each weight &amp; quantity, and add all together.
        </p>

        <div className="pd-multi-list">
          {multiItemsWithTotals.map(({ product: mp, variant, variants: vList, checked, qty: mQty, lineTotal }) => (
            <div key={mp.id} className={`pd-multi-row ${checked ? 'checked' : ''}`}>
              <button
                type="button"
                className={`pd-multi-check ${checked ? 'checked' : ''}`}
                onClick={() => toggleMultiCheck(mp.id)}
                aria-label={`Select ${mp.name}`}
              >
                {checked && <Check size={13} strokeWidth={3} color="#fff" />}
              </button>

              <img src={mp.image} alt={mp.name} className="pd-multi-img" />

              <div className="pd-multi-mid">
                <div className="pd-multi-name">{mp.name}</div>
                <div className="pd-multi-controls">
                  <select
                    value={variant.key}
                    onChange={(e) => setMultiWeight(mp.id, e.target.value)}
                    className="pd-multi-select"
                    aria-label={`Weight for ${mp.name}`}
                  >
                    {vList.map((vo) => (
                      <option key={vo.key} value={vo.key}>
                        {vo.label} (₹{vo.price})
                      </option>
                    ))}
                  </select>

                  <div className="pd-multi-qty">
                    <button type="button" onClick={() => setMultiQty(mp.id, -1)} aria-label="Decrease">
                      <Minus size={12} />
                    </button>
                    <span>{mQty}</span>
                    <button type="button" onClick={() => setMultiQty(mp.id, 1)} aria-label="Increase">
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pd-multi-price">₹{lineTotal}</div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="add-cart-btn"
          style={{ marginTop: 10, padding: '10px 14px', fontSize: 13 }}
          disabled={selectedMultiItems.length === 0}
          onClick={() =>
            onAddMultipleToCart(
              selectedMultiItems.map((m) => ({
                product: {
                  ...m.product,
                  weight: m.variant.label,
                  price: m.variant.price,
                  mrp: m.variant.mrp,
                  discount: m.variant.discount,
                },
                qty: m.qty,
              }))
            )
          }
        >
          Add Selected ({selectedMultiItems.length}) to Cart &bull; ₹{multiCombinedTotal}
        </button>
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
            <div className="pd-spec-row">
              <span className="pd-spec-key">Weight</span>
              <span className="pd-spec-colon">:</span>
              <span className="pd-spec-val">{activeVariant.label}</span>
            </div>
            {Object.entries(product.specs || {})
              .filter(([k]) => k !== 'Weight')
              .map(([key, val]) => (
                <div key={key} className="pd-spec-row">
                  <span className="pd-spec-key">{key}</span>
                  <span className="pd-spec-colon">:</span>
                  <span className="pd-spec-val">{val}</span>
                </div>
              ))}
          </div>
        )}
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
    </div>
  );
}
