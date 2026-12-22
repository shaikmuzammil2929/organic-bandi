import { useEffect, useState } from 'react';
import { X, Check, Trash2, MapPin, ChevronDown, Bell } from 'lucide-react';
import SplashScreen from './components/SplashScreen';
import GlobalHeader from './components/GlobalHeader';
import BottomNav from './components/BottomNav';
import HomeView from './components/HomeView';
import CategoriesView from './components/CategoriesView';
import ShopView from './components/ShopView';
import OrdersView from './components/OrdersView';
import AccountView from './components/AccountView';
import { DELIVERY_LOCATIONS, PRODUCTS } from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [location, setLocation] = useState(DELIVERY_LOCATIONS[0]);
  const [wishlist, setWishlist] = useState(['brown-rice']);
  const [cart, setCart] = useState([
    { ...PRODUCTS[0], qty: 2 },
    { ...PRODUCTS[1], qty: 1 },
  ]);
  const [profile, setProfile] = useState(() => {
    const savedAvatar = localStorage.getItem('organic_bandi_avatar');
    return {
      name: 'Priya',
      email: 'priya@gmail.com',
      phone: '+91 8179993229',
      avatar: savedAvatar || '/images/avatar-priya.jpg',
    };
  });
  const [modal, setModal] = useState(null); // 'location' | 'cart' | 'search' | 'menu' | 'catering' | 'editProfile' | 'notifications'
  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      title: 'Fresh Harvest Arrived!',
      body: 'Organic Brown Rice & Cold-Pressed Oils are back in stock.',
      time: '10m ago',
      unread: true,
    },
    {
      id: 'n2',
      title: 'Order #OB12455 Shipped',
      body: 'Your Organic Snacks order is out for delivery in Tellapur.',
      time: '2h ago',
      unread: true,
    },
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');
  const [splashState, setSplashState] = useState('visible'); // 'visible' | 'fading' | 'hidden'

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashState('fading'), 1550);
    const hideTimer = setTimeout(() => setSplashState('hidden'), 1950);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const hasUnreadNotifications = notifications.some((n) => n.unread);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const handleChangeAvatar = (dataUrl) => {
    setProfile((prev) => ({ ...prev, avatar: dataUrl }));
    try {
      localStorage.setItem('organic_bandi_avatar', dataUrl);
    } catch {
      // Ignore storage quota errors
    }
    showToast('Profile picture updated!');
  };
  const handleToggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.name} added to cart`);
  };

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    setActiveTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const searchResults = PRODUCTS.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="app-shell">
      {splashState !== 'hidden' && (
        <SplashScreen fadingOut={splashState === 'fading'} />
      )}
      <GlobalHeader
        cartCount={cartCount}
        hasUnreadNotifications={hasUnreadNotifications}
        onOpenMenu={() => setModal('menu')}
        onOpenSearch={() => setModal('search')}
        onOpenNotifications={() => setModal('notifications')}
        onOpenCart={() => setModal('cart')}
        onLogoClick={() => handleNavigate('home')}
      />

      <button className="location-bar" onClick={() => setModal('location')}>
        <MapPin size={15} color="#3b7a1e" fill="#3b7a1e" stroke="#ffffff" strokeWidth={1.6} />
        <span>Deliver to {location}</span>
        <ChevronDown size={14} color="#3d3830" />
      </button>

      <main className="main-content">
        {activeTab === 'home' && (
          <HomeView
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onNavigate={handleNavigate}
            onSelectCategory={handleSelectCategory}
            onOpenCatering={() => setModal('catering')}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesView
            onSelectCategory={handleSelectCategory}
            onOpenCatering={() => setModal('catering')}
          />
        )}

        {activeTab === 'shop' && (
          <ShopView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
          />
        )}

        {activeTab === 'orders' && <OrdersView onShowToast={showToast} />}

        {activeTab === 'account' && (
          <AccountView
            profile={profile}
            onEditProfile={() => setModal('editProfile')}
            onChangeAvatar={handleChangeAvatar}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onChangeTab={handleNavigate} />

      {/* Modals */}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {modal === 'location' && 'Select Delivery Location'}
                {modal === 'cart' && `Your Cart (${cartCount} Items)`}
                {modal === 'search' && 'Search Organic Products'}
                {modal === 'menu' && 'Organic Bandi Menu'}
                {modal === 'catering' && 'Organic Catering Enquiry'}
                {modal === 'editProfile' && 'Edit Profile'}
                {modal === 'notifications' && 'Notifications'}
              </div>
              <button onClick={() => setModal(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {modal === 'notifications' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                    }
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#3b7a1e',
                    }}
                  >
                    Mark all as read
                  </button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((item) =>
                          item.id === n.id ? { ...item, unread: false } : item
                        )
                      )
                    }
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: 10,
                      borderRadius: 12,
                      border: '1px solid #ece6d5',
                      background: n.unread ? '#fffbe6' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: '#ebf5e1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Bell size={16} color="#3b7a1e" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#231f20' }}>
                          {n.title}
                        </span>
                        <span style={{ fontSize: 10.5, color: '#66635c' }}>{n.time}</span>
                      </div>
                      <p style={{ fontSize: 11.5, color: '#5b564e', marginTop: 2 }}>{n.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {modal === 'location' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {DELIVERY_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      setLocation(loc);
                      setModal(null);
                      showToast(`Delivery location updated`);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 12px',
                      borderRadius: 10,
                      border: location === loc ? '1.5px solid #3b7a1e' : '1px solid #e5e0d0',
                      background: location === loc ? '#f2f9eb' : '#ffffff',
                      fontSize: 13,
                      fontWeight: 600,
                      textAlign: 'left',
                    }}
                  >
                    <span>{loc}</span>
                    {location === loc && <Check size={16} color="#3b7a1e" />}
                  </button>
                ))}
              </div>
            )}

            {modal === 'cart' && (
              <div>
                {cart.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#66635c', padding: '16px 0' }}>
                    Your cart is empty. Add fresh organic items from Shop!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: 8,
                          border: '1px solid #ece6d5',
                          borderRadius: 10,
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: 8 }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{item.name}</div>
                          <div style={{ fontSize: 11.5, color: '#66635c' }}>
                            ₹{item.price} &times; {item.qty}
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            setCart((prev) => prev.filter((c) => c.id !== item.id))
                          }
                          aria-label="Remove item"
                        >
                          <Trash2 size={16} color="#d62d26" />
                        </button>
                      </div>
                    ))}
                    <button
                      className="add-cart-btn"
                      style={{ marginTop: 6, padding: '10px 14px', fontSize: 13.5 }}
                      onClick={() => {
                        setModal(null);
                        showToast('Order placed successfully!');
                      }}
                    >
                      Proceed to Checkout &bull; ₹
                      {cart.reduce((s, i) => s + i.price * i.qty, 0)}
                    </button>
                  </div>
                )}
              </div>
            )}

            {modal === 'search' && (
              <div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rice, dal, ghee, nuts..."
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1.5px solid #3b7a1e',
                    fontSize: 13.5,
                    marginBottom: 12,
                    outline: 'none',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {searchResults.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 8,
                        border: '1px solid #ece6d5',
                        borderRadius: 10,
                      }}
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: 46, height: 46, objectFit: 'contain' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: '#66635c' }}>
                          {p.weight} &bull; ₹{p.price}
                        </div>
                      </div>
                      <button
                        className="order-action-btn"
                        onClick={() => handleAddToCart(p)}
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modal === 'menu' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'categories', label: 'All Categories' },
                  { id: 'shop', label: 'Shop Organic Groceries' },
                  { id: 'orders', label: 'My Orders' },
                  { id: 'account', label: 'My Account' },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    onClick={() => {
                      handleNavigate(nav.id);
                      setModal(null);
                    }}
                    style={{
                      padding: '11px 12px',
                      borderRadius: 10,
                      background: activeTab === nav.id ? '#ebf5e1' : '#f9f7f0',
                      color: activeTab === nav.id ? '#2a5c14' : '#231f20',
                      fontSize: 13.5,
                      fontWeight: 700,
                      textAlign: 'left',
                    }}
                  >
                    {nav.label}
                  </button>
                ))}
              </div>
            )}

            {modal === 'catering' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setModal(null);
                  showToast('Catering enquiry submitted! We will call you soon.');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <input
                  required
                  placeholder="Event Type (Wedding, Birthday, Corporate)"
                  style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }}
                />
                <input
                  required
                  type="number"
                  placeholder="Approx. Guest Count"
                  style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }}
                />
                <input
                  required
                  type="tel"
                  placeholder="Contact Phone Number"
                  style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }}
                />
                <button type="submit" className="add-cart-btn" style={{ padding: 10, fontSize: 13.5 }}>
                  Submit Catering Enquiry
                </button>
              </form>
            )}

            {modal === 'editProfile' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  setProfile({
                    name: form.get('name') || profile.name,
                    email: form.get('email') || profile.email,
                    phone: form.get('phone') || profile.phone,
                  });
                  setModal(null);
                  showToast('Profile updated');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <input
                  name="name"
                  defaultValue={profile.name}
                  placeholder="Full Name"
                  style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }}
                />
                <input
                  name="email"
                  defaultValue={profile.email}
                  placeholder="Email"
                  style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }}
                />
                <input
                  name="phone"
                  defaultValue={profile.phone}
                  placeholder="Phone"
                  style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }}
                />
                <button type="submit" className="add-cart-btn" style={{ padding: 10, fontSize: 13.5 }}>
                  Save Changes
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
}
