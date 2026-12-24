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
