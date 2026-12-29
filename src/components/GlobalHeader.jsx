import { Menu, Search, ShoppingCart } from 'lucide-react';

export default function GlobalHeader({
  cartCount = 0,
  activeTab = 'home',
  hideActions = false,
  hideCart = false,
  logoSrc,
  announcementText,
  onNavigate,
  onOpenMenu,
  onOpenSearch,
  onOpenCart,
  onLogoClick,
}) {
  const ticker =
    announcementText ||
    '100% Pure Organic Farm-Fresh Groceries • Use Code ORGANIC20 for ₹20 OFF • Fresh A2 Desi Ghee & Wood-Pressed Oils';

  return (
    <header className="global-header">
      {/* Top Scrolling Advertisement Bar */}
      <div className="gh-ad-ticker" aria-label="Promotions">
        <div className="gh-ad-track">
          <span>{ticker}</span>
          <span aria-hidden="true">{ticker}</span>
        </div>
      </div>
      <div className="global-header-inner">
        <div className="global-header-left">
          <button
            type="button"
            className="gh-icon-btn gh-menu-btn"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={25} strokeWidth={2.3} color="#321900" />
          </button>

          <button
            type="button"
            className="gh-logo-btn"
            onClick={onLogoClick}
            aria-label="Organic Bandi Home"
          >
            <img
              src={logoSrc || '/images/logo-clean.png'}
              onError={(e) => {
                e.currentTarget.src = '/images/logo.png';
              }}
              alt="Organic Bandi — Your Health is our Wealth"
              className="gh-logo-img"
            />
          </button>
        </div>

        {!hideActions && onNavigate && (
          <nav className="gh-desktop-nav" aria-label="Desktop Navigation">
            {[
              { id: 'home', label: 'Home' },
              { id: 'categories', label: 'Categories' },
              { id: 'shop', label: 'Shop' },
              { id: 'catering', label: 'Catering' },
              { id: 'orders', label: 'My Orders' },
              { id: 'support', label: 'Support' },
              { id: 'account', label: 'Account' },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                className={`gh-nav-link ${activeTab === nav.id ? 'active' : ''}`}
                onClick={() => onNavigate(nav.id)}
              >
                {nav.label}
              </button>
            ))}
          </nav>
        )}

        {!hideActions && (
          <div className="global-header-right">
            <button
              type="button"
              className="gh-icon-btn"
              onClick={onOpenSearch}
              aria-label="Search products"
            >
              <Search size={23} strokeWidth={2.2} color="#321900" />
            </button>

            {!hideCart && (
              <button
                type="button"
                className="gh-icon-btn"
                onClick={onOpenCart}
                aria-label="Shopping cart"
              >
                <ShoppingCart size={23} strokeWidth={2.2} color="#321900" />
                {cartCount > 0 && <span className="gh-cart-badge">{cartCount}</span>}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Smooth #FFFA9C organic wave */}
      <div className="gh-wave-wrap" aria-hidden="true">
        <svg
          viewBox="0 0 480 28"
          preserveAspectRatio="none"
          className="gh-wave-svg"
        >
          <path
            d="M0,0 L480,0 L480,11 C435,2 385,20 320,15 C250,10 195,24 130,14 C75,5 30,20 0,12 Z"
            fill="#FFFA9C"
          />
          <path
            d="M0,12 C30,20 75,5 130,14 C195,24 250,10 320,15 C385,20 435,2 480,11"
            fill="none"
            stroke="#3B7A1E"
            strokeWidth="2"
          />
        </svg>
      </div>
    </header>
  );
}
