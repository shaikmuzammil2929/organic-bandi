import { useState } from 'react';
import {
  LayoutDashboard,
  LayoutGrid,
  ShoppingBag,
  Boxes,
  ShoppingCart,
  Users,
  Truck,
  CreditCard,
  BadgePercent,
  Image as ImageIcon,
  UtensilsCrossed,
  Headphones,
  Star,
  Bell,
  BarChart3,
  UserCog,
  Settings,
  Menu,
  X,
  Calendar,
  TrendingUp,
  TrendingDown,
  PlusCircle,
  ChevronRight,
  Trophy,
  AlertTriangle,
  Hourglass,
  IndianRupee,
  ArrowLeft,
  Send,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  AVAILABLE_COUPONS,
  BUSINESS_INFO,
  PRODUCTS,
} from '../data/mockData';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: 24 },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'delivery', label: 'Delivery Management', icon: Truck },
  { id: 'payments', label: 'Payments & Transactions', icon: CreditCard },
  { id: 'offers', label: 'Offers & Coupons', icon: BadgePercent },
  { id: 'banners', label: 'Home Page & Banners', icon: ImageIcon },
  { id: 'catering', label: 'Catering Management', icon: UtensilsCrossed },
  { id: 'support', label: 'Customer Support', icon: Headphones },
  { id: 'reviews', label: 'Ratings & Reviews', icon: Star },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'staff', label: 'Staff Management', icon: UserCog },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

const RECENT_ADMIN_ORDERS = [
  { id: 'OB1287', status: 'Delivered', amount: '₹520', time: '24 Dec, 09:45 AM', customer: 'Ananya Reddy' },
  { id: 'OB1286', status: 'Out for Delivery', amount: '₹760', time: '24 Dec, 09:32 AM', customer: 'Karthik Rao' },
  { id: 'OB1285', status: 'Packing', amount: '₹450', time: '24 Dec, 08:50 AM', customer: 'Sneha Sharma' },
  { id: 'OB1284', status: 'Confirmed', amount: '₹620', time: '24 Dec, 08:20 AM', customer: 'Ramesh Naidu' },
  { id: 'OB1283', status: 'New Order', amount: '₹380', time: '24 Dec, 07:55 AM', customer: 'Priya' },
];

const SALES_POINTS = {
  Week: [14, 19, 15.5, 22, 30, 27.5, 22],
  Month: [18, 21, 24, 20, 28, 31, 29],
  Year: [12, 17, 23, 25, 32, 30, 33],
};

export default function AdminPanel({
  orders,
  reviews,
  onExitAdmin,
  onShowToast,
}) {
  const [section, setSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeframe, setTimeframe] = useState('Week');
  const [dateRange, setDateRange] = useState('Last 7 Days');
  const [adminOrders, setAdminOrders] = useState(RECENT_ADMIN_ORDERS);
  const [adminProducts, setAdminProducts] = useState(PRODUCTS.slice(0, 12));
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [chatReply, setChatReply] = useState('');
  const [supportMessages, setSupportMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_support_chat');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'm1',
              sender: 'admin',
              text: 'Namaste! Welcome to Organic Bandi Support. How can we help you today?',
              time: '02:15 PM',
            },
          ];
    } catch {
      return [];
    }
  });

  const handleNavClick = (id) => {
    setSection(id);
    setSidebarOpen(false);
  };

  const handleStatusChange = (orderId, nextStatus) => {
    setAdminOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    onShowToast(`Order #${orderId} updated to ${nextStatus}`);
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) return;
    const added = {
      id: `custom-${Date.now()}`,
      name: newProdName.trim(),
      weight: '1 kg',
      price: Number(newProdPrice),
      mrp: Math.round(Number(newProdPrice) * 1.2),
      discount: '17% OFF',
      category: 'groceries',
      image: '/images/prod-brown-rice.jpg',
    };
    setAdminProducts((prev) => [added, ...prev]);
    setNewProdName('');
    setNewProdPrice('');
    onShowToast(`${added.name} added to catalog!`);
  };

  const handleSendAdminChat = (e) => {
    e.preventDefault();
    if (!chatReply.trim()) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const next = [
      ...supportMessages,
      { id: `adm-${Date.now()}`, sender: 'admin', text: chatReply.trim(), time: nowTime },
    ];
    setSupportMessages(next);
    try {
      localStorage.setItem('organic_bandi_support_chat', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setChatReply('');
    onShowToast('Reply sent to customer!');
  };

  const statusClass = (st) => {
    switch (st) {
      case 'Delivered':
        return 'adm-st-delivered';
      case 'Out for Delivery':
        return 'adm-st-out';
      case 'Packing':
        return 'adm-st-packing';
      case 'Confirmed':
        return 'adm-st-confirmed';
      default:
        return 'adm-st-new';
    }
  };

  const pts = SALES_POINTS[timeframe] || SALES_POINTS.Week;
  const chartCoords = pts.map((v, i) => [40 + i * 70, 145 - (v / 35) * 125]);
  const linePath = chartCoords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const areaPath = `${linePath} L${chartCoords[chartCoords.length - 1][0]},150 L${chartCoords[0][0]},150 Z`;

  return (
    <div className="adm-shell">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="adm-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="adm-sb-logo-box">
          <img
            src="/images/logo-clean.png"
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Organic Bandi"
            className="adm-sb-logo"
          />
          <button
            type="button"
            className="adm-sb-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="adm-nav" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`adm-nav-item ${active ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={17} />
                <span className="adm-nav-lbl">{item.label}</span>
                {item.badge && <span className="adm-nav-badge">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="adm-sb-footer-card">
          <img
            src="/images/logo-clean.png"
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Organic Bandi"
            style={{ height: 40, margin: '0 auto 6px' }}
          />
          <img src="/images/hero-bg.png" alt="Organic Produce" className="adm-sb-basket" />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="adm-main">
        {/* Top Bar */}
        <header className="adm-topbar">
          <div className="adm-tb-left">
            <button
              type="button"
              className="adm-tb-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={22} color="#673b11" />
            </button>
            <button type="button" className="adm-store-btn" onClick={onExitAdmin}>
              <ArrowLeft size={14} /> Storefront
            </button>
          </div>

          <div className="adm-tb-right">
            <button
              type="button"
              className="adm-tb-bell"
              onClick={() => handleNavClick('notifications')}
              aria-label="Notifications"
            >
              <Bell size={20} color="#673b11" />
              <span className="adm-tb-dot" />
            </button>
            <button
              type="button"
              className="adm-profile-pill"
              onClick={() => handleNavClick('staff')}
            >
              <img src="/images/avatar-priya.jpg" alt="Admin" className="adm-avatar" />
              <span>Admin</span>
            </button>
          </div>
        </header>

        {/* Scrollable Admin Workspace */}
        <main className="adm-content">
          {section === 'dashboard' && (
            <>
              {/* Title + Date Filter */}
              <div className="adm-page-head">
                <div>
                  <h1 className="adm-h1">Dashboard</h1>
                  <p className="adm-sub">
                    Welcome back! Here&apos;s what&apos;s happening with your store today.
                  </p>
                </div>
                <div className="adm-date-pill">
                  <Calendar size={14} color="#673b11" />
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    aria-label="Date range"
                  >
                    <option>Last 7 Days</option>
                    <option>Last 30 Days</option>
                    <option>This Year</option>
                  </select>
                </div>
              </div>

              {/* 6 KPI Cards */}
              <div className="adm-kpi-grid">
                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><IndianRupee size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Revenue</div>
                  <div className="adm-kpi-val">₹1,45,800</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 12%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><ShoppingCart size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Orders</div>
                  <div className="adm-kpi-val">1,248</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 8%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><Users size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Customers</div>
                  <div className="adm-kpi-val">856</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 14%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><Hourglass size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Pending Orders</div>
                  <div className="adm-kpi-val">24</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 2%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><Boxes size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Products</div>
                  <div className="adm-kpi-val">{PRODUCTS.length + 120}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 6%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><AlertTriangle size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Low Stock</div>
                  <div className="adm-kpi-val">12</div>
                  <div className="adm-kpi-trend down"><TrendingDown size={12} /> 1%</div>
                </div>
              </div>

              {/* Sales Overview + Quick Actions */}
              <div className="adm-mid-grid">
                <div className="adm-sales-card">
                  <div className="adm-sales-head">
                    <div className="adm-sales-title-pill">
                      <BarChart3 size={16} /> Sales Overview
                    </div>
                    <div className="adm-tf-tabs">
                      {['Week', 'Month', 'Year'].map((tf) => (
                        <button
                          key={tf}
                          type="button"
                          className={`adm-tf-btn ${timeframe === tf ? 'active' : ''}`}
                          onClick={() => setTimeframe(tf)}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="adm-sales-body">
                    <div className="adm-sales-left">
                      <div className="adm-total-sales-box">
                        <div className="adm-ts-lbl">Total Sales</div>
                        <div className="adm-ts-val">₹3,80,250</div>
                        <div className="adm-ts-sub">&uarr; 16% vs last week</div>
                      </div>
                      <div className="adm-mini-metrics">
                        <div><span>Total Orders</span><strong>1,248</strong></div>
                        <div><span>New Customers</span><strong>124</strong></div>
                        <div><span>Avg. Order Value</span><strong>₹450</strong></div>
                      </div>
                    </div>

                    <div className="adm-chart-wrap">
                      <svg viewBox="0 0 500 175" className="adm-chart-svg" aria-label="Sales trend chart">
                        <defs>
                          <linearGradient id="admArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6ab434" stopOpacity="0.38" />
                            <stop offset="100%" stopColor="#6ab434" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        {[30, 65, 100, 135].map((y) => (
                          <line key={y} x1="30" y1={y} x2="480" y2={y} stroke="#ebe6d8" strokeWidth="1" />
                        ))}
                        <path d={areaPath} fill="url(#admArea)" />
                        <path d={linePath} fill="none" stroke="#3b7a1e" strokeWidth="3" />
                        {chartCoords.map(([x, y], i) => (
                          <g key={i}>
                            <circle cx={x} cy={y} r="5" fill="#3b7a1e" stroke="#fff" strokeWidth="2" />
                            <text x={x} y="168" textAnchor="middle" fontSize="11" fill="#673b11" fontWeight="600">
                              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                            </text>
                          </g>
                        ))}
                        <rect x="285" y="4" width="70" height="26" rx="10" fill="#255810" />
                        <text x="320" y="21" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">
                          ₹32,540
                        </text>
                      </svg>
                    </div>

                    <div className="adm-growth-box">
                      <div className="adm-growth-lbl">Growth Trend</div>
                      <div className="adm-growth-val">+16%</div>
                      <div className="adm-growth-sub">Compared to last month</div>
                      <img src="/images/hero-bg.png" alt="Growth" className="adm-growth-img" />
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="adm-qa-card">
                  <div className="adm-qa-head">Quick Actions &#9889;</div>
                  <div className="adm-qa-list">
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('products')}>
                      <PlusCircle size={17} color="#3b7a1e" />
                      <span>Add Product</span>
                      <ChevronRight size={16} />
                    </button>
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('categories')}>
                      <LayoutGrid size={17} color="#673b11" />
                      <span>Add Category</span>
                      <ChevronRight size={16} />
                    </button>
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('orders')}>
                      <ShoppingCart size={17} color="#673b11" />
                      <span>Manage Orders</span>
                      <ChevronRight size={16} />
                    </button>
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('banners')}>
                      <ImageIcon size={17} color="#3b7a1e" />
                      <span>Update Banners</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom 3-Column Row */}
              <div className="adm-bot-grid">
                {/* Best Selling Products */}
                <div className="adm-panel-card">
                  <div className="adm-panel-head">
                    <span><Trophy size={15} color="#c98a2c" /> Best Selling Products</span>
                    <button type="button" onClick={() => handleNavClick('products')}>View All &rarr;</button>
                  </div>
                  <div className="adm-best-grid">
                    {PRODUCTS.slice(0, 3).map((p) => (
                      <div key={p.id} className="adm-best-item">
                        <img src={p.image} alt={p.name} />
                        <div className="adm-best-name">{p.name}</div>
                        <div className="adm-best-price">₹{p.price}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="adm-panel-card">
                  <div className="adm-panel-head">
                    <span><ShoppingCart size={15} color="#673b11" /> Recent Orders</span>
                    <button type="button" onClick={() => handleNavClick('orders')}>View All &rarr;</button>
                  </div>
                  <div className="adm-rec-list">
                    {adminOrders.map((o) => (
                      <div key={o.id} className="adm-rec-row">
                        <strong>#{o.id}</strong>
                        <span className={`adm-st-pill ${statusClass(o.status)}`}>{o.status}</span>
                        <strong>{o.amount}</strong>
                        <span className="adm-rec-time">{o.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Business Analytics */}
                <div className="adm-panel-card">
                  <div className="adm-panel-head">
                    <span><BarChart3 size={15} color="#673b11" /> Business Analytics</span>
                    <span className="adm-month-tag">This Month</span>
                  </div>
                  <div className="adm-ba-grid">
                    <div className="adm-ba-box green">
                      <div className="adm-ba-val">₹3,80,250</div>
                      <div className="adm-ba-lbl">Total Sales</div>
                      <div className="adm-kpi-trend up">&uarr; 16%</div>
                    </div>
                    <div className="adm-ba-box cream">
                      <div className="adm-ba-val">₹32,540</div>
                      <div className="adm-ba-lbl">Discounts</div>
                      <div className="adm-kpi-trend up">&uarr; 10%</div>
                    </div>
                    <div className="adm-ba-box green">
                      <div className="adm-ba-val">₹18,760</div>
                      <div className="adm-ba-lbl">Refunds</div>
                      <div className="adm-kpi-trend down">&darr; 4%</div>
                    </div>
                    <div className="adm-ba-box cream">
                      <div className="adm-ba-val">₹3,29,950</div>
                      <div className="adm-ba-lbl">Profit</div>
                      <div className="adm-kpi-trend up">&uarr; 18%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Brand Strip */}
              <div className="adm-bottom-strip">
                <div>
                  <strong className="adm-bs-brand">Organic Bandi</strong>
                  <div className="adm-bs-sub">Your Health is our Wealth</div>
                </div>
                <div className="adm-bs-mid">Fresh &bull; Healthy &bull; Pure</div>
                <button
                  type="button"
                  className="adm-grow-btn"
                  onClick={() => handleNavClick('reports')}
                >
                  Grow Together &rarr;
                </button>
              </div>
            </>
          )}

          {section === 'categories' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><LayoutGrid size={16} /> Categories ({ALL_CATEGORIES.length})</span>
              </div>
              <div className="adm-cat-grid">
                {ALL_CATEGORIES.map((c) => (
                  <div key={c.id} className="adm-cat-card">
                    <img src={c.image} alt={c.title} />
                    <div>
                      <strong>{c.title.replace(/\n/g, ' ')}</strong>
                      <div className="adm-sub">6 Active Products</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'products' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><ShoppingBag size={16} /> Manage Products ({adminProducts.length})</span>
              </div>
              <form className="adm-inline-form" onSubmit={handleAddProduct}>
                <input
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="New Product Name"
                  className="addr-input"
                />
                <input
                  type="number"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  placeholder="Price (₹)"
                  className="addr-input"
                />
                <button type="submit" className="adm-grow-btn">
                  + Add Product
                </button>
              </form>
              <div className="adm-table-list">
                {adminProducts.map((p) => (
                  <div key={p.id} className="adm-list-row">
                    <img src={p.image} alt={p.name} className="adm-row-img" />
                    <div style={{ flex: 1 }}>
                      <strong>{p.name}</strong>
                      <div className="adm-sub">{p.weight} &bull; ₹{p.price}</div>
                    </div>
                    <button
                      type="button"
                      className="co-trash-btn"
                      onClick={() => {
                        setAdminProducts((prev) => prev.filter((x) => x.id !== p.id));
                        onShowToast('Product removed');
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'orders' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><ShoppingCart size={16} /> All Orders ({adminOrders.length + orders.length})</span>
              </div>
              <div className="adm-table-list">
                {adminOrders.map((o) => (
                  <div key={o.id} className="adm-list-row">
                    <div style={{ flex: 1 }}>
                      <strong>#{o.id} &bull; {o.customer}</strong>
                      <div className="adm-sub">{o.time} &bull; {o.amount}</div>
                    </div>
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="pd-multi-select"
                    >
                      <option>New Order</option>
                      <option>Confirmed</option>
                      <option>Packing</option>
                      <option>Out for Delivery</option>
                      <option>Delivered</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'support' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><Headphones size={16} /> Customer Support Live Chat</span>
              </div>
              <div className="adm-chat-box">
                {supportMessages.map((m) => (
                  <div key={m.id} className={`sup-bubble-row ${m.sender === 'admin' ? 'user' : 'admin'}`}>
                    <div className={`sup-bubble ${m.sender === 'admin' ? 'user' : 'admin'}`}>
                      <div>{m.text}</div>
                      <div className="sup-bubble-meta">{m.sender.toUpperCase()} &bull; {m.time}</div>
                    </div>
                  </div>
                ))}
              </div>
              <form className="adm-inline-form" onSubmit={handleSendAdminChat}>
                <input
                  value={chatReply}
                  onChange={(e) => setChatReply(e.target.value)}
                  placeholder="Reply to customer as Admin..."
                  className="addr-input"
                />
                <button type="submit" className="adm-grow-btn">
                  <Send size={14} /> Send
                </button>
              </form>
            </div>
          )}

          {section === 'reviews' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><Star size={16} /> Customer Ratings &amp; Reviews ({reviews.length})</span>
              </div>
              <div className="adm-table-list">
                {reviews.map((r) => (
                  <div key={r.id} className="adm-list-row">
                    <div style={{ flex: 1 }}>
                      <strong>{r.name}</strong> ({r.rating}&#9733;)
                      <div className="adm-sub">{r.comment}</div>
                    </div>
                    <CheckCircle2 size={18} color="#3b7a1e" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'offers' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><BadgePercent size={16} /> Active Offers &amp; Coupons</span>
              </div>
              <div className="adm-table-list">
                {AVAILABLE_COUPONS.map((c) => (
                  <div key={c.code} className="adm-list-row">
                    <div style={{ flex: 1 }}>
                      <strong>{c.code}</strong>
                      <div className="adm-sub">{c.desc}</div>
                    </div>
                    <span className="addr-default-badge">₹{c.discount} OFF</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!['dashboard', 'categories', 'products', 'orders', 'support', 'reviews', 'offers'].includes(section) && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span>{ADMIN_NAV.find((n) => n.id === section)?.label}</span>
              </div>
              <p className="adm-sub" style={{ marginBottom: 12 }}>
                Store operations for <strong>{BUSINESS_INFO.name}</strong> ({BUSINESS_INFO.address}) are active and synced.
              </p>
              <div className="adm-ba-grid">
                <div className="adm-ba-box green">
                  <div className="adm-ba-val">{BUSINESS_INFO.phone}</div>
                  <div className="adm-ba-lbl">Support Line</div>
                </div>
                <div className="adm-ba-box cream">
                  <div className="adm-ba-val">{BUSINESS_INFO.email}</div>
                  <div className="adm-ba-lbl">Support Email</div>
                </div>
                <div className="adm-ba-box green">
                  <div className="adm-ba-val">{BUSINESS_INFO.hours}</div>
                  <div className="adm-ba-lbl">Store Hours</div>
                </div>
                <div className="adm-ba-box cream">
                  <div className="adm-ba-val">Active</div>
                  <div className="adm-ba-lbl">UPI &amp; COD</div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
