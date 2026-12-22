import { Home, LayoutGrid, ShoppingBag, Package, User } from 'lucide-react';

export default function BottomNav({ activeTab, onChangeTab }) {
  return (
    <div className="bottom-nav-wrap">
      <nav className="bottom-nav" aria-label="Primary Navigation">
        <button
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => onChangeTab('home')}
        >
          <Home size={20} strokeWidth={activeTab === 'home' ? 2.4 : 1.9} />
          <span>Home</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => onChangeTab('categories')}
        >
          <LayoutGrid size={20} strokeWidth={activeTab === 'categories' ? 2.4 : 1.9} />
          <span>Categories</span>
        </button>

        <button
          className="nav-shop-btn"
          onClick={() => onChangeTab('shop')}
          aria-label="Shop"
        >
          <div className="nav-shop-circle">
            <ShoppingBag size={21} strokeWidth={2.2} />
          </div>
          <span className="nav-shop-label">Shop</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => onChangeTab('orders')}
        >
          <Package size={20} strokeWidth={activeTab === 'orders' ? 2.4 : 1.9} />
          <span>My Orders</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'account' ? 'active' : ''}`}
          onClick={() => onChangeTab('account')}
        >
          <User size={20} strokeWidth={activeTab === 'account' ? 2.4 : 1.9} />
          <span>Account</span>
        </button>
      </nav>
    </div>
  );
}
