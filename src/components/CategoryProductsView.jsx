import { useEffect, useState } from 'react';
import { ArrowLeft, LayoutGrid, Search, ShoppingBag, X } from 'lucide-react';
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
  const [activeSubcat, setActiveSubcat] = useState('All');
  const [catQuery, setCatQuery] = useState('');

  useEffect(() => {
    setActiveSubcat('All');
    setCatQuery('');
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

  const qLower = catQuery.trim().toLowerCase();
  const filtered = categoryProducts.filter((p) => {
    const subOk = activeSubcat === 'All' || String(p.subcategory || '').trim() === activeSubcat;
    if (!subOk) return false;
    if (!qLower) return true;
    return (
      String(p.name || '').toLowerCase().includes(qLower) ||
      String(p.subcategory || '').toLowerCase().includes(qLower) ||
      String(p.description || '').toLowerCase().includes(qLower)
    );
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

      {/* Category Search Box (searches ONLY within this category) */}
      <div className="cat-search-bar">
        <Search size={16} color="#795548" />
        <input
          type="text"
          value={catQuery}
          onChange={(e) => setCatQuery(e.target.value)}
          placeholder={`Search in ${catTitle}...`}
          aria-label={`Search in ${catTitle}`}
        />
        {catQuery && (
          <button type="button" onClick={() => setCatQuery('')} aria-label="Clear search">
            <X size={15} color="#795548" />
          </button>
        )}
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
          <div style={{ textAlign: 'center', padding: '32px 16px', background: '#fff', borderRadius: 16, border: '1px solid #eadfb8' }}>
            <ShoppingBag size={36} color="#795548" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 15, fontWeight: 700, color: '#5d4037', marginBottom: 4 }}>
              No products found
            </div>
            <p style={{ fontSize: 12.5, color: '#795548', marginBottom: 14 }}>
              {catQuery
                ? `No products matching "${catQuery}" in ${catTitle}.`
                : `No products in ${catTitle} yet.`}
            </p>
            <button type="button" className="view-all-btn" onClick={() => (catQuery ? setCatQuery('') : onBrowseAll())}>
              {catQuery ? 'Clear Search' : 'Browse All Products'}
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
