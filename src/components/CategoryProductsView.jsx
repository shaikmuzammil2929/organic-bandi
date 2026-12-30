import { useEffect, useState } from 'react';
import { ArrowLeft, LayoutGrid, Leaf, ShoppingBag } from 'lucide-react';
import ProductCard from './ProductCard';

export default function CategoryProductsView({
  category,
  categoryId,
  products = [],
  wishlist = [],
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onBack,
  onOpenCategories,
  onBrowseAll,
}) {
  const [sortBy, setSortBy] = useState('popular');
  const [activeSubcat, setActiveSubcat] = useState('All');

  useEffect(() => {
    setActiveSubcat('All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [categoryId]);

  const catTitle = String(category?.title || categoryId || 'Category').replace(/\n/g, ' ');
  const catDesc = category?.description || category?.subtitle || '100% Pure, Natural & Chemical-Free Organic Range';
  const catImg = category?.image || '/images/cat-groceries.jpg';

  const categoryProducts = products.filter((p) => {
    if (p.active === false) return false;
    const pCat = String(p.category || '').trim().toLowerCase();
    const target = String(categoryId || '').trim().toLowerCase();
    return pCat === target;
  });

  const subCategories = [
    'All',
    ...Array.from(
      new Set(
        categoryProducts
          .map((p) => String(p.subcategory || '').trim())
          .filter((s) => s && s !== 'All')
      )
    ),
  ];

  const filtered = categoryProducts
    .filter((p) => activeSubcat === 'All' || String(p.subcategory || '').trim() === activeSubcat)
    .sort((a, b) => {
      if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
      if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
      return Number(a.popularRank ?? 99) - Number(b.popularRank ?? 99);
    });

  return (
    <div className="cat-detail-page" style={{ paddingBottom: 24 }}>
      <div className="subpage-top-bar" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="view-all-btn"
            onClick={onBack}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', fontSize: 12 }}
          >
            <ArrowLeft size={14} /> Go Back
          </button>
          <h1 style={{ margin: 0 }}>{catTitle}</h1>
        </div>
        <button
          type="button"
          className="view-all-btn"
          onClick={onOpenCategories}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', fontSize: 12 }}
        >
          <LayoutGrid size={14} /> Different Category
        </button>
      </div>

      {/* Category Hero Banner */}
      <div className="shop-hero" style={{ marginBottom: 14 }}>
        <div className="shop-hero-text">
          <h2>
            {catTitle}
            <span>{filtered.length} {filtered.length === 1 ? 'Product' : 'Products'}</span>
          </h2>
          <p>{catDesc}</p>
        </div>
        <img src={catImg} alt={catTitle} className="shop-hero-img" />
      </div>

      {/* Heading + Sort */}
      <div className="shop-products-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Leaf size={16} color="#3b7a1e" fill="#74c328" />
          <h2>{catTitle} Products</h2>
        </div>
        <select
          className="shop-sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort category products"
        >
          <option value="popular">Sort By: Popular</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {/* Sub-categories Filter Pills */}
      {subCategories.length > 1 && (
        <div className="subfilter-strip" style={{ marginBottom: 12 }}>
          {subCategories.map((sub) => (
            <button
              key={sub}
              type="button"
              className={`subfilter-pill ${activeSubcat === sub ? 'active' : ''}`}
              onClick={() => setActiveSubcat(sub)}
              style={{ padding: '7px 14px' }}
            >
              <span>{sub}</span>
            </button>
          ))}
        </div>
      )}

      {/* Filtered Products Grid */}
      <div className="section-block shop-products-fade">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', background: '#fff', borderRadius: 16, border: '1px solid #e4ebd8' }}>
            <ShoppingBag size={36} color="#74c328" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 15, fontWeight: 700, color: '#2b4719', marginBottom: 4 }}>
              No products in {catTitle} yet
            </div>
            <p style={{ fontSize: 12.5, color: '#5c6653', marginBottom: 14 }}>
              Products added to this category in Admin Panel will appear here immediately.
            </p>
            <button type="button" className="view-all-btn" onClick={onBrowseAll}>
              Browse All Products
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
