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
  Pencil,
  Upload,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  AVAILABLE_COUPONS,
  BUSINESS_INFO,
  DELIVERY_LOCATIONS,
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

const INITIAL_SECTION_DATA = {
  categories: ALL_CATEGORIES.map((c) => ({
    id: c.id,
    title: c.title.replace(/\n/g, ' '),
    subtitle: '6 Active Products',
    image: c.image,
  })),
  products: PRODUCTS.slice(0, 12).map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.weight} • ₹${p.price}`,
    image: p.image,
  })),
  inventory: PRODUCTS.slice(0, 8).map((p, i) => ({
    id: `inv-${p.id}`,
    title: p.name,
    subtitle: `Stock: ${i % 3 === 0 ? 'Low (8 units)' : `${35 + i * 5} units`}`,
    image: p.image,
  })),
  orders: [
    { id: 'OB1287', title: 'Order #OB1287 • Ananya Reddy', subtitle: 'Delivered • ₹520 • 24 Dec, 09:45 AM', image: '/images/prod-brown-rice.jpg' },
    { id: 'OB1286', title: 'Order #OB1286 • Karthik Rao', subtitle: 'Out for Delivery • ₹760 • 24 Dec, 09:32 AM', image: '/images/prod-mixed-nuts.jpg' },
    { id: 'OB1285', title: 'Order #OB1285 • Sneha Sharma', subtitle: 'Packing • ₹450 • 24 Dec, 08:50 AM', image: '/images/prod-toor-dal.jpg' },
    { id: 'OB1284', title: 'Order #OB1284 • Ramesh Naidu', subtitle: 'Confirmed • ₹620 • 24 Dec, 08:20 AM', image: '/images/prod-desi-ghee.jpg' },
    { id: 'OB1283', title: 'Order #OB1283 • Priya', subtitle: 'New Order • ₹380 • 24 Dec, 07:55 AM', image: '/images/cat-snacks.jpg' },
  ],
  customers: [
    { id: 'cust-1', title: 'Priya', subtitle: '+91 8179993229 • 12 Orders • Tellapur', image: '/images/avatar-priya.jpg' },
    { id: 'cust-2', title: 'Ananya Reddy', subtitle: 'ananya@gmail.com • 8 Orders • Gachibowli', image: '/images/avatar-priya.jpg' },
    { id: 'cust-3', title: 'Karthik Rao', subtitle: 'karthik@gmail.com • 5 Orders • Kondapur', image: '/images/avatar-priya.jpg' },
  ],
  delivery: DELIVERY_LOCATIONS.map((loc, idx) => ({
    id: `del-${idx}`,
    title: loc,
    subtitle: 'Standard (2–3 Days) • Active Zone',
    image: '/images/hero-bg.png',
  })),
  payments: [
    { id: 'pay-1', title: 'TXN #UPI99412 • ₹520', subtitle: 'Google Pay (UPI) • Success • #OB1287', image: '/images/prod-brown-rice.jpg' },
    { id: 'pay-2', title: 'TXN #UPI99409 • ₹760', subtitle: 'PhonePe (UPI) • Success • #OB1286', image: '/images/prod-mixed-nuts.jpg' },
    { id: 'pay-3', title: 'TXN #COD99388 • ₹450', subtitle: 'Cash on Delivery • Pending • #OB1285', image: '/images/prod-toor-dal.jpg' },
  ],
  offers: AVAILABLE_COUPONS.map((c) => ({
    id: c.code,
    title: `${c.code} (₹${c.discount} OFF)`,
    subtitle: c.desc,
    image: '/images/cat-groceries.jpg',
  })),
  banners: [
    { id: 'ban-1', title: 'Home Hero Banner', subtitle: '100% Organic Food & Groceries', image: '/images/hero-bg.png' },
    { id: 'ban-2', title: 'Organic Catering Banner', subtitle: 'Weddings • Parties • Corporate Events', image: '/images/catering-bg.png' },
  ],
  catering: [
    { id: 'catg-1', title: 'Wedding Sadhya (100 Pax)', subtitle: 'Ramesh Naidu • 28 Dec 2026 • Confirmed', image: '/images/catering-bg.png' },
    { id: 'catg-2', title: 'Corporate Wellness Lunch (50 Pax)', subtitle: 'Tech Park • 30 Dec 2026 • Pending', image: '/images/cat-catering.jpg' },
  ],
  notifications: [
    { id: 'not-1', title: 'Fresh Harvest Arrived!', subtitle: 'Sent to all customers • 10m ago', image: '/images/hero-bg.png' },
    { id: 'not-2', title: 'Weekend Offer ORGANIC20', subtitle: 'Active push notification', image: '/images/cat-groceries.jpg' },
  ],
  reports: [
    { id: 'rep-1', title: 'Monthly Sales Report', subtitle: 'Total Sales: ₹3,80,250 • Profit: ₹3,29,950', image: '/images/hero-bg.png' },
    { id: 'rep-2', title: 'Top Category: Organic Groceries', subtitle: '42% of total revenue', image: '/images/cat-groceries.jpg' },
  ],
  staff: [
    { id: 'stf-1', title: 'Suresh Kumar • Store Manager', subtitle: 'Tellapur Hub • Active', image: '/images/avatar-priya.jpg' },
    { id: 'stf-2', title: 'Ravi Teja • Delivery Lead', subtitle: 'Hyderabad West • Active', image: '/images/avatar-priya.jpg' },
  ],
  settings: [
    { id: 'set-1', title: 'Store Name & Tagline', subtitle: `${BUSINESS_INFO.name} — ${BUSINESS_INFO.tagline}`, image: '/images/logo.png' },
    { id: 'set-2', title: 'Contact & Hours', subtitle: `${BUSINESS_INFO.phone} • ${BUSINESS_INFO.hours}`, image: '/images/logo.png' },
  ],
};

const SALES_POINTS = {
  Week: [14, 19, 15.5, 22, 30, 27.5, 22],
  Month: [18, 21, 24, 20, 28, 31, 29],
  Year: [12, 17, 23, 25, 32, 30, 33],
};

export default function AdminPanel({
  reviews,
  onExitAdmin,
  onShowToast,
}) {
  const [section, setSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeframe, setTimeframe] = useState('Week');
  const [dateRange, setDateRange] = useState('Last 7 Days');

  const [sectionItems, setSectionItems] = useState(() => ({
    ...INITIAL_SECTION_DATA,
    reviews: reviews.map((r) => ({
      id: r.id,
      title: `${r.name} (${r.rating}★)`,
      subtitle: r.comment,
      image: '/images/avatar-priya.jpg',
    })),
  }));

  // Modal state for Upload New & Edit across all sections
  const [crudModalOpen, setCrudModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formCategory, setFormCategory] = useState('Groceries');
  const [formImage, setFormImage] = useState('');

  // Support Chat state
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
    setCrudModalOpen(false);
    setEditingId(null);
    setFormTitle('');
    setFormSubtitle('');
    setFormCategory('Groceries');
    setFormImage('');
  };

  const openUploadModal = () => {
    setEditingId(null);
    setFormTitle('');
    setFormSubtitle('');
    setFormCategory('Groceries');
    setFormImage('/images/prod-brown-rice.jpg');
    setCrudModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const currentList = sectionItems[section] || [];

    if (editingId) {
      const updated = currentList.map((item) =>
        item.id === editingId
          ? {
              ...item,
              title: formTitle.trim(),
              subtitle: formSubtitle.trim() || item.subtitle,
              category: formCategory,
              image: formImage || item.image,
            }
          : item
      );
      setSectionItems((prev) => ({ ...prev, [section]: updated }));
      onShowToast('Changes saved!');
    } else {
      const newItem = {
        id: `${section}-${Date.now()}`,
        title: formTitle.trim(),
        subtitle: formSubtitle.trim() || `${formCategory} • Added by Admin`,
        category: formCategory,
        image: formImage || '/images/prod-brown-rice.jpg',
      };
      setSectionItems((prev) => ({ ...prev, [section]: [newItem, ...currentList] }));
      onShowToast('New item uploaded!');
    }

    setCrudModalOpen(false);
    setEditingId(null);
    setFormTitle('');
    setFormSubtitle('');
    setFormImage('');
  };

  const handleEditItem = (item) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormSubtitle(item.subtitle);
    setFormCategory(item.category || 'Groceries');
    setFormImage(item.image || '/images/prod-brown-rice.jpg');
    setCrudModalOpen(true);
  };

  const handleDeleteItem = (id) => {
    setSectionItems((prev) => ({
      ...prev,
      [section]: (prev[section] || []).filter((item) => item.id !== id),
    }));
    if (editingId === id) {
      setEditingId(null);
      setFormTitle('');
      setFormSubtitle('');
      setFormImage('');
    }
    onShowToast('Item deleted');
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

  const pts = SALES_POINTS[timeframe] || SALES_POINTS.Week;
  const chartCoords = pts.map((v, i) => [40 + i * 70, 145 - (v / 35) * 125]);
  const linePath = chartCoords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const areaPath = `${linePath} L${chartCoords[chartCoords.length - 1][0]},150 L${chartCoords[0][0]},150 Z`;

  const activeNavMeta = ADMIN_NAV.find((n) => n.id === section);
  const currentItems = sectionItems[section] || [];

  return (
    <div className="adm-shell">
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

        <main className="adm-content">
          {section === 'dashboard' ? (
            <>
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

              <div className="adm-bot-grid">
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

                <div className="adm-panel-card">
                  <div className="adm-panel-head">
                    <span><ShoppingCart size={15} color="#673b11" /> Recent Orders</span>
                    <button type="button" onClick={() => handleNavClick('orders')}>View All &rarr;</button>
                  </div>
                  <div className="adm-rec-list">
                    {(sectionItems.orders || []).slice(0, 5).map((o) => (
                      <div key={o.id} className="adm-rec-row">
                        <strong>#{o.id}</strong>
                        <span className="adm-st-pill adm-st-delivered">{o.subtitle.split('•')[0]}</span>
                        <strong>{o.subtitle.split('•')[1] || ''}</strong>
                      </div>
                    ))}
                  </div>
                </div>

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
          ) : section === 'support' ? (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><Headphones size={16} /> Customer Support Live Chat</span>
                <button type="button" onClick={() => handleNavClick('dashboard')}>&larr; Dashboard</button>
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
          ) : (
            /* Dedicated Section View with Upload New Popup, Edit Popup & Delete */
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span>{activeNavMeta?.label} ({currentItems.length})</span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    type="button"
                    className="adm-grow-btn"
                    style={{ color: '#fff' }}
                    onClick={openUploadModal}
                  >
                    <PlusCircle size={14} /> Upload New
                  </button>
                  <button type="button" onClick={() => handleNavClick('dashboard')}>&larr; Dashboard</button>
                </div>
              </div>

              {/* Section Items List with Edit & Delete */}
              <div className="adm-table-list">
                {currentItems.map((item) => (
                  <div key={item.id} className="adm-list-row">
                    {item.image && <img src={item.image} alt={item.title} className="adm-row-img" />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong className="adm-row-title">{item.title}</strong>
                      <div className="adm-sub">{item.subtitle}</div>
                    </div>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-edit-btn"
                        onClick={() => handleEditItem(item)}
                        aria-label="Edit item"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="adm-del-btn"
                        onClick={() => handleDeleteItem(item.id)}
                        aria-label="Delete item"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
      {/* Upload New / Edit Popup Modal */}
      {crudModalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setCrudModalOpen(false)}>
          <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>{editingId ? `Edit ${activeNavMeta?.label}` : `Upload New ${activeNavMeta?.label}`}</h2>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setCrudModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="adm-modal-form" onSubmit={handleSaveItem}>
              <div className="adm-modal-img-row">
                <img
                  src={formImage || '/images/prod-brown-rice.jpg'}
                  alt="Preview"
                  className="adm-modal-preview"
                />
                <label className="adm-upload-btn">
                  <Upload size={14} />
                  <span>{editingId ? 'Change Image' : 'Upload Image'}</span>
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                </label>
              </div>

              <label className="adm-modal-lbl">
                <span>Title / Name</span>
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={`Enter ${activeNavMeta?.label} title...`}
                  className="addr-input"
                />
              </label>

              <label className="adm-modal-lbl">
                <span>Category / Section Group</span>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="addr-input"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.title.replace(/\n/g, ' ')}>
                      {c.title.replace(/\n/g, ' ')}
                    </option>
                  ))}
                </select>
              </label>

              <label className="adm-modal-lbl">
                <span>Details / Price / Weight / Status</span>
                <input
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  placeholder="e.g. 1 kg • ₹180 • In Stock"
                  className="addr-input"
                />
              </label>

              <div className="adm-modal-actions">
                <button
                  type="button"
                  className="adm-cancel-btn"
                  onClick={() => setCrudModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="adm-grow-btn">
                  <PlusCircle size={14} /> {editingId ? 'Save Changes' : 'Upload & Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
