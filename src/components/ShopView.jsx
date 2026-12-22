import { useState } from 'react';
import {
  LayoutGrid,
  Wheat,
  Cookie,
  Soup,
  Milk,
  Flame,
  Package,
  Sprout,
  Droplet,
  CupSoda,
  Utensils,
} from 'lucide-react';
import { PRODUCTS, SHOP_SUB_FILTERS, SHOP_TOP_CATEGORIES } from '../data/mockData';
import ProductCard from './ProductCard';

function TopCatIcon({ icon }) {
  switch (icon) {
    case 'grid':
      return <LayoutGrid size={18} />;
    case 'wheat':
      return <Wheat size={18} />;
    case 'cookie':
      return <Cookie size={18} />;
    case 'bowl':
      return <Soup size={18} />;
    case 'milk':
      return <Milk size={18} />;
    case 'mortar':
      return <Flame size={18} />;
    case 'jar':
      return <Package size={18} />;
    case 'grains':
      return <Sprout size={18} />;
    case 'droplet':
      return <Droplet size={18} />;
    case 'cup':
      return <CupSoda size={18} />;
    case 'utensils':
      return <Utensils size={18} />;
    default:
      return <LayoutGrid size={18} />;
  }
}

export default function ShopView({
  selectedCategory,
  onSelectCategory,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
}) {
  const [subFilter, setSubFilter] = useState('All');
  const [sortBy, setSortBy] = useState('popular');

  const filtered = PRODUCTS.filter((p) => {
    const catMatch =
      selectedCategory === 'all' ||
      p.category === selectedCategory ||
      (selectedCategory === 'groceries' && p.category === 'groceries');
    const subMatch = subFilter === 'All' || p.subFilter === subFilter;
    return catMatch && subMatch;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return a.popularRank - b.popularRank;
  });

  return (
    <div>
      {/* Shop Top Banner */}
      <div className="shop-hero">
        <div className="shop-hero-text">
          <h2>
            Organic
            <span>Groceries</span>
          </h2>
          <p>Pure &bull; Natural &bull; Chemical Free</p>
        </div>
        <img src="/images/cat-groceries.jpg" alt="Organic Groceries" className="shop-hero-img" />
      </div>

      {/* 6-Item Category Icon Strip */}
      <div className="shop-cat-strip">
        {SHOP_TOP_CATEGORIES.map((item) => (
          <button
            key={item.id}
            className={`shop-cat-pill ${selectedCategory === item.id ? 'active' : ''}`}
            onClick={() => {
              onSelectCategory(item.id);
              setSubFilter('All');
            }}
          >
            <TopCatIcon icon={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Shop Products Header + Sort */}
      <div className="shop-controls-row">
        <h2 className="section-title">Shop Products</h2>
        <div className="sort-select-wrap">
          <span>Sort By:</span>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="popular">Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Sub-filter Pills */}
      <div className="subfilter-strip">
        {SHOP_SUB_FILTERS.map((pill) => (
          <button
            key={pill}
            className={`subfilter-pill ${subFilter === pill ? 'active' : ''}`}
            onClick={() => setSubFilter(pill)}
          >
            {pill}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="section-block" style={{ paddingTop: 2, paddingBottom: 14 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px 12px', color: '#66635c', fontSize: 13 }}>
            No products found in this filter.{' '}
            <button
              style={{ color: '#3b7a1e', fontWeight: 700, textDecoration: 'underline' }}
              onClick={() => {
                onSelectCategory('all');
                setSubFilter('All');
              }}
            >
              Show All
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
