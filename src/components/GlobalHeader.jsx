import { Menu, Search, ShoppingCart, MapPin, ChevronDown, Bell, User, Heart } from 'lucide-react';

export default function GlobalHeader({
  cartCount = 0,
  wishlistCount = 0,
  activeTab = 'home',
  location = 'Tellapur, Hyderabad – 502032',
  isLoggedIn = false,
  hideActions = false,
  hideCart = false,
  hideSearch = false,
  logoSrc,
  announcementText,
  onNavigate,
  onOpenLocation,
  onOpenMenu,
  onOpenSearch,
  onOpenWishlist,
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
            <Menu size={25} strokeWidth={2.3} color="#4e2609" />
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

        {!hideActions && (
          <button
            type="button"
            className="gh-desktop-loc"
            onClick={onOpenLocation}
            title="Change delivery location"
          >
            <MapPin size={17} color="#795548" />
            <span className="gh-loc-text">
              <small>Deliver to</small>
              <strong>{location} <ChevronDown size={13} style={{ verticalAlign: 'middle' }} /></strong>
            </span>
          </button>
        )}

        {!hideActions && !hideSearch && (
          <button
            type="button"
            className="gh-desktop-search"
            onClick={onOpenSearch}
            aria-label="Search for organic products"
          >
            <Search size={17} color="#795548" />
            <span>Search for organic products</span>
          </button>
        )}

        {!hideActions && (
          <div className="global-header-right">
            {isLoggedIn && (
              <button
                type="button"
                className="gh-icon-btn gh-desktop-bell"
                onClick={() => onNavigate?.('orders')}
                aria-label="Order notifications"
              >
                <Bell size={20} strokeWidth={2} color="#4e2609" />
                <span className="gh-bell-dot" />
              </button>
            )}

            <button
              type="button"
              className={`gh-desktop-account ${activeTab === 'account' ? 'active' : ''}`}
              onClick={() => onNavigate?.('account')}
            >
              <User size={17} color="#4e2609" />
              <span>{isLoggedIn ? 'Account' : 'Login'}</span>
            </button>

            {isLoggedIn && (
              <button
                type="button"
                className="gh-icon-btn"
                onClick={onOpenWishlist}
                aria-label="Wishlist"
              >
                <Heart size={22} strokeWidth={2.2} color="#4e2609" />
                {wishlistCount > 0 && <span className="gh-cart-badge">{wishlistCount}</span>}
              </button>
            )}

            {!hideCart && (
              <button
                type="button"
                className="gh-icon-btn"
                onClick={onOpenCart}
                aria-label="Shopping cart"
              >
                <ShoppingCart size={23} strokeWidth={2.2} color="#4e2609" />
                {cartCount > 0 && <span className="gh-cart-badge">{cartCount}</span>}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Desktop Secondary Horizontal Menu Bar (matches reference desktop screenshots) */}
      {!hideActions && onNavigate && (
        <nav className="gh-desktop-subnav" aria-label="Desktop Navigation">
          {[
            { id: 'home', label: 'Home' },
            { id: 'categories', label: 'Categories', hasChevron: true },
            { id: 'shop', label: 'Shop' },
            { id: 'catering', label: 'Catering' },
            { id: 'orders', label: 'My Orders' },
          ].map((nav) => (
            <button
              key={nav.id}
              type="button"
              className={`gh-subnav-link ${activeTab === nav.id ? 'active' : ''}`}
              onClick={() => onNavigate(nav.id)}
            >
              <span>{nav.label}</span>
              {nav.hasChevron && <ChevronDown size={14} />}
            </button>
          ))}
        </nav>
      )}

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
            stroke="#4e2609"
            strokeWidth="2"
          />
        </svg>
      </div>
    </header>
  );
}
