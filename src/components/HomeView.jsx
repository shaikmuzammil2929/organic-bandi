import { ArrowRight, Leaf, ShieldCheck, Truck, Headphones, Check } from 'lucide-react';
import { HOME_QUICK_CATEGORIES, PRODUCTS } from '../data/mockData';
import ProductCard from './ProductCard';

export default function HomeView({
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onNavigate,
  onSelectCategory,
  onOpenCatering,
}) {
  const featuredProducts = PRODUCTS.filter((p) => p.featured);

  return (
    <div>
      {/* Hero Section with image copy 6.png */}
      <section
        className="hero-banner"
        style={{ backgroundImage: "url('/images/hero-bg.png')" }}
      >
        <div className="hero-content">
          <div className="hero-title-green">100% Organic</div>
          <div className="hero-title-brown">Food &amp; Groceries</div>
          <p className="hero-subtitle">Fresh &bull; Natural &bull; Healthy</p>
          <button className="hero-cta" onClick={() => onNavigate('shop')}>
            Shop Now <ArrowRight size={14} />
          </button>
        </div>

        <div className="hero-dots" aria-hidden="true">
          <span className="hero-dot active" />
          <span className="hero-dot" />
          <span className="hero-dot" />
        </div>
      </section>

      {/* Trust Badges Strip */}
      <section className="trust-strip" aria-label="Our Promises">
        <div className="trust-item">
          <div className="trust-icon">
            <Leaf size={22} strokeWidth={2} />
          </div>
          <div className="trust-label">100%<br />Organic</div>
        </div>
        <div className="trust-item">
          <div className="trust-icon">
            <ShieldCheck size={22} strokeWidth={2} />
          </div>
          <div className="trust-label">Premium<br />Quality</div>
        </div>
        <div className="trust-item">
          <div className="trust-icon">
            <Truck size={22} strokeWidth={2} />
          </div>
          <div className="trust-label">On Time<br />Delivery</div>
        </div>
        <div className="trust-item">
          <div className="trust-icon">
            <Headphones size={22} strokeWidth={2} />
          </div>
          <div className="trust-label">Dedicated<br />Support</div>
        </div>
      </section>

      {/* Shop by Categories */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">Shop by Categories</h2>
          <button className="view-all-btn" onClick={() => onNavigate('categories')}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="quick-cat-grid">
          {HOME_QUICK_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className="quick-cat-card"
              onClick={() => {
                if (cat.id === 'catering') {
                  onOpenCatering();
                } else {
                  onSelectCategory(cat.id);
                }
              }}
            >
              <img src={cat.image} alt={cat.label} className="quick-cat-img" />
              <span className="quick-cat-label">{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Organic Catering Services Banner */}
      <section
        className="catering-banner"
        style={{ backgroundImage: "url('/images/catering-bg.png')" }}
      >
        <div className="catering-title">
          Organic<br />Catering<br />
          <span className="catering-title-yellow">Services</span>
        </div>

        <div className="catering-right">
          <ul className="catering-list">
            <li>
              <span className="catering-check"><Check size={9} strokeWidth={3} /></span>
              Weddings
            </li>
            <li>
              <span className="catering-check"><Check size={9} strokeWidth={3} /></span>
              Birthday Parties
            </li>
            <li>
              <span className="catering-check"><Check size={9} strokeWidth={3} /></span>
              Corporate Events
            </li>
            <li>
              <span className="catering-check"><Check size={9} strokeWidth={3} /></span>
              Family Functions
            </li>
          </ul>
          <button className="catering-cta" onClick={onOpenCatering}>
            Enquire Now <ArrowRight size={12} />
          </button>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-block" style={{ paddingBottom: 14 }}>
        <div className="section-header">
          <h2 className="section-title">Featured Products</h2>
          <button className="view-all-btn" onClick={() => onNavigate('shop')}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="product-grid">
          {featuredProducts.map((product) => (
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
      </section>
    </div>
  );
}
