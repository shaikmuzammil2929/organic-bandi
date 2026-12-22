import { Menu, Search, Bell, ShoppingCart } from 'lucide-react';

export default function GlobalHeader({
  cartCount = 0,
  hasUnreadNotifications = true,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onOpenCart,
  onLogoClick,
}) {
  return (
    <header className="global-header">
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
              src="/images/logo-clean.png"
              onError={(e) => {
                e.currentTarget.src = '/images/logo.png';
              }}
              alt="Organic Bandi — Your Health is our Wealth"
              className="gh-logo-img"
            />
          </button>
        </div>

        <div className="global-header-right">
          <button
            type="button"
            className="gh-icon-btn"
            onClick={onOpenSearch}
            aria-label="Search products"
          >
            <Search size={23} strokeWidth={2.2} color="#321900" />
          </button>

          <button
            type="button"
            className="gh-icon-btn"
            onClick={onOpenNotifications}
            aria-label="Notifications"
          >
            <Bell size={23} strokeWidth={2.2} color="#321900" />
            {hasUnreadNotifications && <span className="gh-notif-dot" />}
          </button>

          <button
            type="button"
            className="gh-icon-btn"
            onClick={onOpenCart}
            aria-label="Shopping cart"
          >
            <ShoppingCart size={23} strokeWidth={2.2} color="#321900" />
            {cartCount > 0 && <span className="gh-cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* Smooth golden-yellow organic wave blending seamlessly into page background */}
      <div className="gh-wave-wrap" aria-hidden="true">
        <svg
          viewBox="0 0 480 26"
          preserveAspectRatio="none"
          className="gh-wave-svg"
        >
          <defs>
            <linearGradient id="ghWaveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF5BF" />
              <stop offset="55%" stopColor="#FFF2AE" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#F7F5EE" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L480,0 L480,10 C435,2 385,18 320,14 C250,10 195,22 130,13 C75,5 30,18 0,11 Z"
            fill="#FFF5BF"
          />
          <path
            d="M0,10 C35,17 78,4 132,12 C196,21 252,9 322,13 C386,17 436,2 480,9 L480,26 L0,26 Z"
            fill="url(#ghWaveGrad)"
          />
        </svg>
      </div>
    </header>
  );
}
