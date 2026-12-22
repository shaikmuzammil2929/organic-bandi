import { Menu, Search, Bell, ShoppingCart, MapPin, ChevronDown } from 'lucide-react';

export default function Header({
  location,
  cartCount,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onOpenCart,
  onOpenLocation,
  onLogoClick,
}) {
  return (
    <header className="app-header">
      <div className="header-top">
        <button className="header-menu-btn" onClick={onOpenMenu} aria-label="Open menu">
          <Menu size={24} strokeWidth={2} />
        </button>

        <div className="header-logo-wrap" onClick={onLogoClick} role="button" tabIndex={0}>
          <img
            src="/images/logo-clean.png"
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Organic Bandi"
            className="header-logo"
          />
        </div>

        <div className="header-actions">
          <button className="icon-btn" onClick={onOpenSearch} aria-label="Search">
            <Search size={21} strokeWidth={2} />
          </button>
          <button className="icon-btn" onClick={onOpenNotifications} aria-label="Notifications">
            <Bell size={21} strokeWidth={2} />
            <span className="notif-dot" />
          </button>
          <button className="icon-btn" onClick={onOpenCart} aria-label="Cart">
            <ShoppingCart size={21} strokeWidth={2} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>

      <button className="location-bar" onClick={onOpenLocation}>
        <MapPin size={15} color="#3b7a1e" fill="#3b7a1e" stroke="#ffffff" strokeWidth={1.6} />
        <span>Deliver to {location}</span>
        <ChevronDown size={14} color="#3d3830" />
      </button>
    </header>
  );
}
