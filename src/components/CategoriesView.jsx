import {
  ArrowRight,
  Leaf,
  Wheat,
  Cookie,
  Utensils,
  Milk,
  Flame,
  Sprout,
  Droplet,
  CupSoda,
  Package,
} from 'lucide-react';
import { ALL_CATEGORIES } from '../data/mockData';

function CategoryIcon({ type }) {
  switch (type) {
    case 'leaf':
      return <Leaf size={15} />;
    case 'wheat':
      return <Wheat size={15} />;
    case 'cookie':
      return <Cookie size={15} />;
    case 'utensils':
      return <Utensils size={15} />;
    case 'milk':
      return <Milk size={15} />;
    case 'jar':
      return <Package size={15} />;
    case 'mortar':
      return <Flame size={15} />;
    case 'grains':
      return <Sprout size={15} />;
    case 'droplet':
      return <Droplet size={15} />;
    case 'cup':
      return <CupSoda size={15} />;
    default:
      return <Leaf size={15} />;
  }
}

export default function CategoriesView({ categories = ALL_CATEGORIES, onSelectCategory, onOpenCatering }) {
  return (
    <div>
      {/* Categories Hero Banner (image 57) */}
      <div className="categories-banner">
        <div className="cat-banner-left">
          <div className="cat-banner-pill">
            <span className="cat-banner-leaf-badge" aria-hidden="true">
              <Leaf size={14} color="#ffffff" />
            </span>
            <span>Categories</span>
          </div>
          <p className="cat-banner-sub">Shop by Organic Range</p>
        </div>
        <img
          src="/images/hero-bg.png"
          alt="Fresh Organic Vegetables & Grains"
          className="cat-banner-basket"
        />
        <svg viewBox="0 0 480 26" preserveAspectRatio="none" className="cat-banner-wave" aria-hidden="true">
          <path d="M0,18 C120,0 320,26 480,10 L480,26 L0,26 Z" fill="#f7f4e8" />
          <path d="M0,18 C120,0 320,26 480,10" fill="none" stroke="#c89d54" strokeWidth="1.6" />
        </svg>
      </div>

      {/* Horizontal Row Category Cards (matches image 71) */}
      <div className="categories-row-list">
        {categories.filter((c) => c.active !== false).map((cat) => (
          <button
            key={cat.id}
            className="category-row-card"
            onClick={() => {
              if (cat.id === 'catering') {
                onOpenCatering();
              } else {
                onSelectCategory(cat.id);
              }
            }}
          >
            <img
              src={cat.image}
              alt={cat.title.replace(/\n/g, ' ')}
              className="category-row-img"
              loading="lazy"
              decoding="async"
            />
            <div className="category-row-mid">
              <span className="category-row-icon">
                <CategoryIcon type={cat.icon} />
              </span>
              <span className="category-row-title">{cat.title.replace(/\n/g, ' ')}</span>
            </div>
            <span className="category-row-arrow">
              <ArrowRight size={15} strokeWidth={2.4} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
