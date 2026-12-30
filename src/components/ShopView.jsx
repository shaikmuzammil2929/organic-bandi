import { useEffect, useRef, useState } from 'react';
import { Leaf, Search, X } from 'lucide-react';
import { PRODUCTS, SHOP_SUB_FILTERS, SHOP_TOP_CATEGORIES } from '../data/mockData';
import ProductCard from './ProductCard';

const CATEGORY_THUMBS = {
  all: '/images/hero-bg.png',
  groceries: '/images/cat-groceries.jpg',
  snacks: '/images/cat-snacks.jpg',
  'fresh-food': '/images/cat-fresh-food.jpg',
  dairy: '/images/cat-dairy.png',
  spices: '/images/cat-spices.png',
  pickles: '/images/cat-pickles.jpg',
  flours: '/images/cat-flours.jpg',
  oils: '/images/cat-oils.jpg',
  drinks: '/images/cat-drinks.jpg',
  catering: '/images/cat-catering.jpg',
};

const SUBFILTER_THUMBS = {
  All: '/images/hero-bg.png',
  Rice: '/images/prod-brown-rice.jpg',
  Pulses: '/images/prod-toor-dal.jpg',
  Millets: '/images/cat-flours.jpg',
  Oils: '/images/cat-oils.jpg',
  Snacks: '/images/cat-snacks.jpg',
};

export default function ShopView({
  products = PRODUCTS,
  categories = [],
  selectedCategory,
  onSelectCategory,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
}) {
  const [subFilter, setSubFilter] = useState('All');
  const [shopQuery, setShopQuery] = useState('');
  const [scrollTick, setScrollTick] = useState(0);
  const productsSectionRef = useRef(null);

  const extraCategories = categories
    .filter((c) => c.active !== false && !SHOP_TOP_CATEGORIES.some((t) => t.id === c.id))
    .map((c) => ({ id: c.id, label: String(c.title || c.id), image: c.image }));
  const allShopCategories = [...SHOP_TOP_CATEGORIES, ...extraCategories];

  const activeCategoryObj = allShopCategories.find((c) => c.id === selectedCategory);
  const activeCategoryName =
    !activeCategoryObj || activeCategoryObj.id === 'all'
      ? 'All'
      : activeCategoryObj.label.replace(/\n/g, ' ');
  const sectionHeading = `${activeCategoryName} Products`;

  const scrollToProducts = () => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (productsSectionRef.current) {
          productsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 45);
    });
  };

  useEffect(() => {
    if (selectedCategory !== 'all' || scrollTick > 0) {
      scrollToProducts();
    }
  }, [selectedCategory, scrollTick]);

  const qLower = shopQuery.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (p.active === false) return false;
    const pCat = (p.category || '').toLowerCase();
    const catMatch =
      selectedCategory === 'all' ||
      pCat === selectedCategory ||
      pCat.includes(selectedCategory);
    const subMatch = subFilter === 'All' || !p.subFilter || p.subFilter === subFilter;
    const qMatch = !qLower || String(p.name || '').toLowerCase().includes(qLower) || String(p.subcategory || '').toLowerCase().includes(qLower);
    return catMatch && subMatch && qMatch;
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

      {/* Shop by Categories (4-col centered brown-pill cards) */}
      <div className="shop-by-cat-heading">
        <span className="shop-by-cat-line" />
        <Leaf size={14} color="#795548" fill="#ffd54f" />
        <h2>Shop by Categories</h2>
        <Leaf size={14} color="#795548" fill="#ffd54f" />
        <span className="shop-by-cat-line" />
      </div>

      <div className="shop-cat-strip">
        {allShopCategories.map((item) => (
          <button
            key={item.id}
            className={`shop-cat-pill ${selectedCategory === item.id ? 'active' : ''}`}
            onClick={() => {
              onSelectCategory(item.id);
              setSubFilter('All');
              setScrollTick((t) => t + 1);
            }}
          >
            <img
              src={item.image || CATEGORY_THUMBS[item.id] || '/images/cat-groceries.jpg'}
              alt={item.label.replace(/\n/g, ' ')}
              className="shop-cat-thumb"
            />
            <span className="shop-cat-badge">{item.label.replace(/\n/g, ' ')}</span>
            <span className="shop-cat-leaf" aria-hidden="true">
              <Leaf size={10} color="#795548" fill="#ffd54f" />
            </span>
          </button>
        ))}
      </div>

      {/* Shop Products Header + Category Search */}
      <div
        ref={productsSectionRef}
        className="shop-controls-row"
        style={{ scrollMarginTop: 94 }}
      >
        <h2 className="section-title">{sectionHeading}</h2>
        <div className="cat-search-bar" style={{ margin: 0, maxWidth: 280 }}>
          <Search size={15} color="#795548" />
          <input
            type="text"
            value={shopQuery}
            onChange={(e) => setShopQuery(e.target.value)}
            placeholder={`Search in ${activeCategoryName}...`}
            aria-label={`Search in ${activeCategoryName}`}
          />
          {shopQuery && (
            <button type="button" onClick={() => setShopQuery('')} aria-label="Clear search">
              <X size={14} color="#795548" />
            </button>
          )}
        </div>
      </div>

      {/* 3-Column Sub-filter Pills with Related Pics */}
      <div className="subfilter-strip">
        {SHOP_SUB_FILTERS.map((pill) => (
          <button
            key={pill}
            className={`subfilter-pill ${subFilter === pill ? 'active' : ''}`}
            onClick={() => setSubFilter(pill)}
          >
            <img
              src={SUBFILTER_THUMBS[pill] || '/images/hero-bg.png'}
              alt={pill}
              className="subfilter-thumb"
            />
            <span>{pill}</span>
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div
        key={`${selectedCategory}-${subFilter}`}
        className="section-block shop-products-fade"
        style={{ paddingTop: 2, paddingBottom: 14 }}
      >
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px 12px', color: '#66635c', fontSize: 13 }}>
            No products found in this filter.{' '}
            <button
              style={{ color: '#795548', fontWeight: 700, textDecoration: 'underline' }}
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
