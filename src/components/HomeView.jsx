import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Leaf,
  ShieldCheck,
  Truck,
  Headphones,
  Check,
  Star,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  BOTTLE_PRODUCT_IDS,
  HOME_FAQS,
  PRODUCTS,
} from '../data/mockData';
import ProductCard from './ProductCard';
import HomeFooter from './HomeFooter';

export default function HomeView({
  products = PRODUCTS,
  categories = ALL_CATEGORIES,
  wishlist,
  reviews,
  siteSettings,
  onSubmitReview,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onNavigate,
  onSelectCategory,
  onOpenCatering,
  onOpenPolicy,
}) {
  const faqRef = useRef(null);
  const revListRef = useRef(null);
  const [isPausedRev, setIsPausedRev] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    const el = revListRef.current;
    if (!el || reviews.length <= 1 || isPausedRev) return undefined;

    const timer = setInterval(() => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      if (el.scrollLeft >= maxScroll - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 225, behavior: 'smooth' });
      }
    }, 2600);

    return () => clearInterval(timer);
  }, [reviews.length, isPausedRev]);

  const activeProducts = products.filter((p) => p.active !== false);
  const activeCategories = categories.filter((c) => c.active !== false);
  const featuredProducts = activeProducts.filter((p) => p.featured || p.addedByAdmin);
  const bottleProducts = activeProducts.filter((p) => BOTTLE_PRODUCT_IDS.includes(p.id));

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewText.trim()) return;
    onSubmitReview({
      name: reviewerName.trim(),
      rating: reviewRating,
      comment: reviewText.trim(),
    });
    setReviewerName('');
    setReviewRating(5);
    setReviewText('');
    setShowReviewForm(false);
  };

  return (
    <div className="home-page">
      {/* 2. Hero Banner */}
      <section
        className="hero-banner"
        style={{ backgroundImage: `url('${siteSettings?.heroImage || '/images/hero-bg.png'}')` }}
      >
        <div className="hero-content">
          <div className="hero-title-green">{siteSettings?.heroTitleGreen || '100% Organic'}</div>
          <div className="hero-title-brown">{siteSettings?.heroTitleBrown || 'Food & Groceries'}</div>
          <p className="hero-subtitle">{siteSettings?.heroSubtitle || 'Fresh • Natural • Healthy'}</p>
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

      {/* 3. Featured Categories */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">Shop by Categories</h2>
          <button className="view-all-btn" onClick={() => onNavigate('categories')}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="quick-cat-grid">
          {activeCategories.map((cat) => (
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
              <img src={cat.image} alt={cat.title.replace(/\n/g, ' ')} className="quick-cat-img" />
              <span className="quick-cat-label">{cat.title.replace(/\n/g, ' ')}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Featured Products */}
      <section className="section-block">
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

      {/* 5. All Relevant Product Collections (including Bottles & Catering) */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">Pure Oils, Ghee &amp; Bottles</h2>
          <button className="view-all-btn" onClick={() => onSelectCategory('groceries')}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="product-grid">
          {bottleProducts.map((product) => (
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

      {/* 6. Why Choose Organic Bandi? */}
      <section className="section-block">
        <div className="section-header" style={{ marginBottom: 8 }}>
          <h2 className="section-title">Why Choose Organic Bandi?</h2>
        </div>

        <div className="trust-strip" style={{ margin: 0 }} aria-label="Our Promises">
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
        </div>
      </section>

      {/* 7. Purity First – Quality Promise */}
      <section className="purity-section">
        <div className="purity-badge">
          <Leaf size={12} fill="#3b7a1e" color="#3b7a1e" /> Purity First &bull; Quality Always
        </div>
        <h2 className="purity-title">Traditional Indian Purity in Every Kitchen</h2>
        <p className="purity-desc">
          Inspired by the traditional Indian way of living, we bring unpolished grains,
          wood-pressed oils, and bilona A2 ghee straight from trusted organic farms to your home.
        </p>
        <button
          type="button"
          className="purity-btn"
          onClick={() => onNavigate('about')}
        >
          Read Our Journey <ArrowRight size={13} />
        </button>
      </section>

      {/* 8. Customer Reviews & Ratings */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">Customer Reviews</h2>
          <button
            type="button"
            className="rev-write-btn"
            onClick={() => setShowReviewForm((v) => !v)}
          >
            + Write Review
          </button>
        </div>

        {showReviewForm && (
          <form className="rev-form" onSubmit={handleReviewSubmit}>
            <div className="rev-stars-input">
              <span>Your Rating:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setReviewRating(n)}
                  aria-label={`Rate ${n} stars`}
                >
                  <Star
                    size={18}
                    color="#E59819"
                    fill={n <= reviewRating ? '#E59819' : 'none'}
                  />
                </button>
              ))}
            </div>
            <input
              required
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="Your Name"
              className="rev-input"
            />
            <textarea
              required
              rows={2}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your experience with Organic Bandi..."
              className="rev-input"
            />
            <button type="submit" className="add-cart-btn">
              Submit Review
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="rev-empty-card">
            No customer reviews yet. Be the first to share your experience!
          </div>
        ) : (
          <div
            className="rev-list"
            ref={revListRef}
            onMouseEnter={() => setIsPausedRev(true)}
            onMouseLeave={() => setIsPausedRev(false)}
            onTouchStart={() => setIsPausedRev(true)}
            onTouchEnd={() => setIsPausedRev(false)}
          >
            {reviews.map((rev) => (
              <div key={rev.id} className="rev-card">
                <div className="rev-card-top">
                  <span className="rev-author">{rev.name}</span>
                  <span className="rev-stars">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={13}
                        color="#E59819"
                        fill={s <= rev.rating ? '#E59819' : 'none'}
                      />
                    ))}
                  </span>
                </div>
                <p className="rev-comment">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 9. Frequently Asked Questions */}
      <section className="section-block" ref={faqRef}>
        <div className="section-header" style={{ marginBottom: 8 }}>
          <h2 className="section-title">Frequently Asked Questions</h2>
        </div>

        <div className="faq-list">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="faq-q"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>
                {isOpen && <div className="faq-a">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Premium Footer (Home Page ONLY) */}
      <HomeFooter
        siteSettings={siteSettings}
        onNavigate={onNavigate}
        onSelectCategory={onSelectCategory}
        onOpenPolicy={onOpenPolicy}
        onScrollToFaq={() => faqRef.current?.scrollIntoView({ behavior: 'smooth' })}
        onOpenCatering={onOpenCatering}
      />
    </div>
  );
}
