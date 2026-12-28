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
      {/* Wooden Sign Banner */}
      <div
        className="categories-banner"
        style={{ backgroundImage: "url('/images/banner-green.png')" }}
      >
        <div className="wood-sign">Categories</div>
      </div>

      {/* 2-Column Categories Grid */}
      <div className="categories-grid">
        {categories.filter((c) => c.active !== false).map((cat) => (
          <button
            key={cat.id}
            className="category-card"
            onClick={() => {
              if (cat.id === 'catering') {
                onOpenCatering();
              } else {
                onSelectCategory(cat.id);
              }
            }}
          >
            <img src={cat.image} alt={cat.title.replace(/\n/g, ' ')} className="category-card-img" />
            <div className="category-card-info">
              <div className="category-icon-circle">
                <CategoryIcon type={cat.icon} />
              </div>
              <div className="category-card-title">{cat.title}</div>
              <div className="category-arrow-circle">
                <ArrowRight size={13} strokeWidth={2.5} />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
