import { useState } from 'react';
import {
  LayoutDashboard,
  LayoutGrid,
  ShoppingBag,
  ShoppingCart,
  Users,
  CreditCard,
  BadgePercent,
  UtensilsCrossed,
  Headphones,
  Star,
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
  ShieldCheck,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Tag,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  AVAILABLE_COUPONS,
  PRODUCTS,
} from '../data/mockData';
import {
  CategoriesAdmin,
  ProductsAdmin,
  CustomersAdmin,
  PaymentsAdmin,
  CateringAdmin,
  SupportAdmin,
  ReviewsAdmin,
  StaffAdmin,
  WebsiteSettingsAdmin,
} from './AdminSections';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: 24 },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments & Transactions', icon: CreditCard },
  { id: 'offers', label: 'Offers & Coupons', icon: BadgePercent },
  { id: 'catering', label: 'Catering Management', icon: UtensilsCrossed },
  { id: 'support', label: 'Customer Support', icon: Headphones },
  { id: 'reviews', label: 'Ratings & Reviews', icon: Star },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'staff', label: 'Staff Management', icon: UserCog },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

const INITIAL_SECTION_DATA = {
  categories: ALL_CATEGORIES.map((c, idx) => ({
    id: c.id,
    title: c.title.replace(/\n/g, ' '),
    subtitle: `${12 + idx * 3} Active Products`,
    image: c.image,
    active: true,
  })),
  products: PRODUCTS.slice(0, 12).map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.weight} • ₹${p.price}`,
    category: p.category || 'Groceries',
    image: p.image,
    active: true,
  })),
  orders: [
    { id: 'OB1287', title: 'Order #OB1287 • Ananya Reddy', subtitle: 'Delivered • ₹520 • 24 Dec, 09:45 AM', image: '/images/prod-brown-rice.jpg' },
    { id: 'OB1286', title: 'Order #OB1286 • Karthik Rao', subtitle: 'Out for Delivery • ₹760 • 24 Dec, 09:32 AM', image: '/images/prod-mixed-nuts.jpg' },
    { id: 'OB1285', title: 'Order #OB1285 • Sneha Sharma', subtitle: 'Packing • ₹450 • 24 Dec, 08:50 AM', image: '/images/prod-toor-dal.jpg' },
    { id: 'OB1284', title: 'Order #OB1284 • Ramesh Naidu', subtitle: 'Confirmed • ₹620 • 24 Dec, 08:20 AM', image: '/images/prod-desi-ghee.jpg' },
    { id: 'OB1283', title: 'Order #OB1283 • Priya', subtitle: 'New Order • ₹380 • 24 Dec, 07:55 AM', image: '/images/cat-snacks.jpg' },
  ],
  customers: [
    {
      id: 'cust-1',
      title: 'Priya',
      phone: '+91 8179993229',
      email: 'priya@organicbandi.in',
      orders: 12,
      spent: '₹12,450',
      type: 'VIP',
      active: true,
      subtitle: '+91 8179993229 • 12 Orders • Tellapur',
      image: '/images/avatar-priya.jpg',
    },
    {
      id: 'cust-2',
      title: 'Ananya Reddy',
      phone: '+91 98481 22334',
      email: 'ananya@gmail.com',
      orders: 8,
      spent: '₹8,640',
      type: 'Returning',
      active: true,
      subtitle: 'ananya@gmail.com • 8 Orders • Gachibowli',
      image: '/images/avatar-priya.jpg',
    },
    {
      id: 'cust-3',
      title: 'Karthik Rao',
      phone: '+91 99123 44556',
      email: 'karthik@gmail.com',
      orders: 5,
      spent: '₹4,120',
      type: 'Returning',
      active: true,
      subtitle: 'karthik@gmail.com • 5 Orders • Kondapur',
      image: '/images/avatar-priya.jpg',
    },
    {
      id: 'cust-4',
      title: 'Sneha Sharma',
      phone: '+91 90001 77889',
      email: 'sneha.s@gmail.com',
      orders: 2,
      spent: '₹1,290',
      type: 'New',
      active: true,
      subtitle: 'sneha.s@gmail.com • 2 Orders • Madhapur',
      image: '/images/avatar-priya.jpg',
    },
  ],
  payments: [
    {
      id: 'pay-1',
      txnId: 'TXN99412',
      customer: 'Ananya Reddy',
      amount: 520,
      method: 'UPI (GPay)',
      status: 'Paid',
      date: '26 Dec 2026',
      title: 'TXN #UPI99412 • ₹520',
      subtitle: 'Google Pay (UPI) • Paid • #OB1287',
      image: '/images/prod-brown-rice.jpg',
    },
    {
      id: 'pay-2',
      txnId: 'TXN99409',
      customer: 'Karthik Rao',
      amount: 760,
      method: 'UPI (PhonePe)',
      status: 'Paid',
      date: '26 Dec 2026',
      title: 'TXN #UPI99409 • ₹760',
      subtitle: 'PhonePe (UPI) • Paid • #OB1286',
      image: '/images/prod-mixed-nuts.jpg',
    },
    {
      id: 'pay-3',
      txnId: 'TXN99388',
      customer: 'Sneha Sharma',
      amount: 450,
      method: 'COD',
      status: 'Pending',
      date: '25 Dec 2026',
      title: 'TXN #COD99388 • ₹450',
      subtitle: 'Cash on Delivery • Pending • #OB1285',
      image: '/images/prod-toor-dal.jpg',
    },
    {
      id: 'pay-4',
      txnId: 'TXN99351',
      customer: 'Ramesh Naidu',
      amount: 620,
      method: 'Card',
      status: 'Failed',
      date: '24 Dec 2026',
      title: 'TXN #CRD99351 • ₹620',
      subtitle: 'HDFC Card • Failed • #OB1284',
      image: '/images/prod-desi-ghee.jpg',
    },
  ],
  offers: AVAILABLE_COUPONS.map((c) => ({
    id: c.code,
    title: `${c.code} (₹${c.discount} OFF)`,
    subtitle: c.desc,
    image: '/images/cat-groceries.jpg',
  })),
};

const STAFF_PERMISSIONS = [
  'Manage Products',
  'Manage Orders',
  'View Analytics',
  'Customer Support',
  'Website Settings',
];

const INITIAL_STAFF = [
  {
    id: 'stf-1',
    name: 'Suresh Kumar',
    contact: '+91 98480 11223',
    role: 'Store Manager',
    permissions: ['Manage Products', 'Manage Orders', 'View Analytics'],
  },
  {
    id: 'stf-2',
    name: 'Kavya Reddy',
    contact: 'support@organicbandi.in',
    role: 'Support Executive',
    permissions: ['Customer Support', 'Manage Orders'],
  },
];

const SALES_POINTS = {
  Week: [14, 19, 15.5, 22, 30, 27.5, 22],
  Month: [18, 21, 24, 20, 28, 31, 29],
  Year: [12, 17, 23, 25, 32, 30, 33],
};

export default function AdminPanel({
  initialSection = 'dashboard',
  reviews,
  tickets,
  onResolveTicket,
  cateringMenu,
  onUpdateCateringMenu,
  cateringBookings,
  siteSettings,
  onUpdateSettings,
  onExitAdmin,
  onShowToast,
}) {
  const [section, setSection] = useState(initialSection);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeframe, setTimeframe] = useState('Week');
  const [selectedDate, setSelectedDate] = useState('2026-12-26');

  const [sectionItems, setSectionItems] = useState(() => ({
    ...INITIAL_SECTION_DATA,
    reviews: reviews.map((r) => ({
      id: r.id,
      title: `${r.name} (${r.rating}★)`,
      subtitle: r.comment,
      image: '/images/avatar-priya.jpg',
    })),
  }));

  // Generic Upload New / Edit Modal state
  const [crudModalOpen, setCrudModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formCategory, setFormCategory] = useState('Groceries');
  const [formImage, setFormImage] = useState('');

  // Catering Menu form state
  const [editingCatId, setEditingCatId] = useState(null);
  const [catName, setCatName] = useState('');
  const [catPrice, setCatPrice] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImg, setCatImg] = useState('/images/catering-bg.png');

  // Staff Management state
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [staffName, setStaffName] = useState('');
  const [staffContact, setStaffContact] = useState('');
  const [staffRole, setStaffRole] = useState('Store Manager');
  const [staffPerms, setStaffPerms] = useState(['Manage Products', 'Manage Orders']);

  // Support Chat & Ticket Resolve state
  const [chatReply, setChatReply] = useState('');
  const [ticketAnswers, setTicketAnswers] = useState({});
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

  // Offers & Coupons dedicated state
  const [coupons, setCoupons] = useState(() =>
    AVAILABLE_COUPONS.map((c, idx) => ({
      id: `cpn-${idx}`,
      code: c.code,
      discountType: 'Flat ₹',
      discountValue: c.discount,
      minOrder: idx === 1 ? 499 : 199,
      expiry: '2026-12-31',
      desc: c.desc,
      active: true,
    }))
  );
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState('Flat ₹');
  const [cpnValue, setCpnValue] = useState('');
  const [cpnMinOrder, setCpnMinOrder] = useState('199');
  const [cpnExpiry, setCpnExpiry] = useState('2026-12-31');
  const [cpnDesc, setCpnDesc] = useState('');

  // Reports Calendar state
  const [repFrom, setRepFrom] = useState('2026-12-01');
  const [repTo, setRepTo] = useState('2026-12-26');

  // Website Settings local draft
  const [draftSettings, setDraftSettings] = useState(siteSettings);

  const handleNavClick = (id) => {
    setSection(id);
    setSidebarOpen(false);
    setCrudModalOpen(false);
    setEditingId(null);
  };

  const openUploadModal = () => {
    setEditingId(null);
    setFormTitle('');
    setFormSubtitle('');
    setFormCategory('Groceries');
    setFormImage('/images/prod-brown-rice.jpg');
    setCrudModalOpen(true);
  };

  const handleImageFile = (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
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
    onShowToast('Item deleted');
  };

  const handleAddCateringItem = (e) => {
    e.preventDefault();
    if (!catName.trim() || !catPrice) return;
    if (editingCatId) {
      const updated = cateringMenu.map((item) =>
        item.id === editingCatId
          ? {
              ...item,
              name: catName.trim(),
              desc: catDesc.trim() || item.desc,
              pricePerPlate: Number(catPrice),
              image: catImg || item.image,
            }
          : item
      );
      onUpdateCateringMenu(updated);
      setEditingCatId(null);
      onShowToast('Catering menu item updated!');
    } else {
      const nextItem = {
        id: `cm-${Date.now()}`,
        name: catName.trim(),
        desc: catDesc.trim() || '100% Organic freshly prepared catering menu',
        pricePerPlate: Number(catPrice),
        image: catImg || '/images/catering-bg.png',
      };
      onUpdateCateringMenu([nextItem, ...cateringMenu]);
      onShowToast('Catering menu item added!');
    }
    setCatName('');
    setCatPrice('');
    setCatDesc('');
    setCatImg('/images/catering-bg.png');
  };

  const handleEditCateringItem = (item) => {
    setEditingCatId(item.id);
    setCatName(item.name);
    setCatPrice(String(item.pricePerPlate));
    setCatDesc(item.desc || '');
    setCatImg(item.image || '/images/catering-bg.png');
  };

  const toggleStaffPerm = (perm) => {
    setStaffPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreateStaff = (e) => {
    e.preventDefault();
    if (!staffName.trim()) return;
    setStaffList((prev) => [
      {
        id: `stf-${Date.now()}`,
        name: staffName.trim(),
        contact: staffContact.trim() || 'staff@organicbandi.in',
        role: staffRole,
        permissions: staffPerms,
      },
      ...prev,
    ]);
    setStaffName('');
    setStaffContact('');
    onShowToast('Staff member created with role-based access!');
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

  const handleSaveCoupon = (e) => {
    e.preventDefault();
    if (!cpnCode.trim() || !cpnValue) return;
    if (editingCouponId) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.id === editingCouponId
            ? {
                ...c,
                code: cpnCode.trim().toUpperCase(),
                discountType: cpnType,
                discountValue: Number(cpnValue),
                minOrder: Number(cpnMinOrder) || 0,
                expiry: cpnExpiry,
                desc: cpnDesc.trim() || c.desc,
              }
            : c
        )
      );
      setEditingCouponId(null);
      onShowToast('Coupon updated!');
    } else {
      setCoupons((prev) => [
        {
          id: `cpn-${Date.now()}`,
          code: cpnCode.trim().toUpperCase(),
          discountType: cpnType,
          discountValue: Number(cpnValue),
          minOrder: Number(cpnMinOrder) || 0,
          expiry: cpnExpiry,
          desc: cpnDesc.trim() || 'Special Organic Bandi discount',
          active: true,
        },
        ...prev,
      ]);
      onShowToast('New coupon created!');
    }
    setCpnCode('');
    setCpnValue('');
    setCpnDesc('');
  };

  const handleDownloadExcel = () => {
    const csvRows = [
      ['Organic Bandi Sales Report', `${repFrom} to ${repTo}`],
      [],
      ['Metric', 'Value'],
      ['Gross Revenue', 'Rs. 3,80,250'],
      ['Net Profit', 'Rs. 3,29,950'],
      ['Avg. Order Value', 'Rs. 450'],
      ['Customer Satisfaction', '4.8 / 5'],
      [],
      ['Category', 'Revenue', 'Share'],
      ['Organic Groceries', 'Rs. 1,59,705', '42%'],
      ['Oils, Ghee & Bottles', 'Rs. 98,865', '26%'],
      ['Organic Snacks', 'Rs. 60,840', '16%'],
      ['Organic Catering', 'Rs. 60,840', '16%'],
    ];
    const csvContent = csvRows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `organic-bandi-report-${repFrom}-to-${repTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Excel (CSV) report downloaded!');
  };

  const handleDownloadPdf = () => {
    window.print();
    onShowToast('Opening PDF print dialog...');
  };

  const dateSeed = selectedDate
    .split('-')
    .reduce((acc, part) => acc + Number(part || 0), 0);
  const scaleFactor = 0.85 + ((dateSeed % 7) * 0.05);
  const dynRevenue = Math.round(145800 * scaleFactor).toLocaleString('en-IN');
  const dynOrders = Math.round(1248 * scaleFactor).toLocaleString('en-IN');
  const dynCustomers = Math.round(856 * scaleFactor).toLocaleString('en-IN');
  const dynPending = Math.max(4, Math.round(24 * scaleFactor));
  const dynSales = Math.round(380250 * scaleFactor).toLocaleString('en-IN');
  const dynProfit = Math.round(329950 * scaleFactor).toLocaleString('en-IN');
  const dynPeak = Math.round(32540 * scaleFactor).toLocaleString('en-IN');

  const pts = (SALES_POINTS[timeframe] || SALES_POINTS.Week).map((v) =>
    Number((v * scaleFactor).toFixed(1))
  );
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
            src={siteSettings.logo || '/images/logo-clean.png'}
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
            src={siteSettings.logo || '/images/logo-clean.png'}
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
              className="adm-profile-pill"
              onClick={() => handleNavClick('staff')}
            >
              <img src="/images/avatar-priya.jpg" alt="Admin" className="adm-avatar" />
              <span>Admin</span>
            </button>
          </div>
        </header>

        <main className="adm-content">
          {section === 'dashboard' && (
            <>
              <div className="adm-page-head">
                <div>
                  <h1 className="adm-h1">Dashboard</h1>
                  <p className="adm-sub">
                    Welcome back! Here&apos;s what&apos;s happening with your store today.
                  </p>
                </div>
                <label className="adm-date-pill" style={{ cursor: 'pointer' }}>
                  <Calendar size={14} color="#673b11" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setSelectedDate(e.target.value);
                      onShowToast(`Dashboard updated for ${e.target.value}`);
                    }}
                    className="adm-date-input"
                    aria-label="Select dashboard calendar date"
                  />
                </label>
              </div>

              <div className="adm-kpi-grid">
                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><IndianRupee size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Revenue</div>
                  <div className="adm-kpi-val">₹{dynRevenue}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 12%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><ShoppingCart size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Orders</div>
                  <div className="adm-kpi-val">{dynOrders}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 8%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><Users size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Customers</div>
                  <div className="adm-kpi-val">{dynCustomers}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 14%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><Hourglass size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Pending Orders</div>
                  <div className="adm-kpi-val">{dynPending}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 2%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><ShoppingBag size={18} color="#fff" /></div>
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
                        <div className="adm-ts-val">₹{dynSales}</div>
                        <div className="adm-ts-sub">&uarr; 16% vs last week</div>
                      </div>
                      <div className="adm-mini-metrics">
                        <div><span>Total Orders</span><strong>{dynOrders}</strong></div>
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
                        <rect x="285" y="4" width="76" height="26" rx="10" fill="#255810" />
                        <text x="323" y="21" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">
                          ₹{dynPeak}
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
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('settings')}>
                      <Settings size={17} color="#3b7a1e" />
                      <span>Website Settings</span>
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
                      <div className="adm-ba-val">₹{dynSales}</div>
                      <div className="adm-ba-lbl">Total Sales</div>
                      <div className="adm-kpi-trend up">&uarr; 16%</div>
                    </div>
                    <div className="adm-ba-box cream">
                      <div className="adm-ba-val">₹{dynPeak}</div>
                      <div className="adm-ba-lbl">Discounts</div>
                      <div className="adm-kpi-trend up">&uarr; 10%</div>
                    </div>
                    <div className="adm-ba-box green">
                      <div className="adm-ba-val">₹18,760</div>
                      <div className="adm-ba-lbl">Refunds</div>
                      <div className="adm-kpi-trend down">&darr; 4%</div>
                    </div>
                    <div className="adm-ba-box cream">
                      <div className="adm-ba-val">₹{dynProfit}</div>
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
          )}

          {/* Categories (image 34 & 35) */}
          {section === 'categories' && (
            <CategoriesAdmin
              items={sectionItems.categories}
              onOpenModal={openUploadModal}
              onToggleActive={(id) =>
                setSectionItems((p) => ({
                  ...p,
                  categories: p.categories.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
                }))
              }
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
            />
          )}

          {/* Products (image 36 & 37) */}
          {section === 'products' && (
            <ProductsAdmin
              items={sectionItems.products}
              onOpenModal={openUploadModal}
              onToggleActive={(id) =>
                setSectionItems((p) => ({
                  ...p,
                  products: p.products.map((x) => (x.id === id ? { ...x, active: !x.active } : x)),
                }))
              }
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
              onDuplicate={(item) => {
                setSectionItems((p) => ({
                  ...p,
                  products: [{ ...item, id: `dup-${Date.now()}`, title: `${item.title} (Copy)` }, ...p.products],
                }));
                onShowToast('Product duplicated!');
              }}
            />
          )}

          {/* Customers (image 38 & 39) */}
          {section === 'customers' && (
            <CustomersAdmin
              items={sectionItems.customers}
              onOpenModal={openUploadModal}
              onToggleActive={(id) =>
                setSectionItems((p) => ({
                  ...p,
                  customers: p.customers.map((x) => (x.id === id ? { ...x, active: !x.active } : x)),
                }))
              }
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
            />
          )}

          {/* Payments & Transactions (image 40 & 41) */}
          {section === 'payments' && (
            <PaymentsAdmin items={sectionItems.payments} onExportCsv={handleDownloadExcel} />
          )}

          {/* Catering Management (image 42 & 43) */}
          {section === 'catering' && (
            <CateringAdmin
              cateringMenu={cateringMenu}
              bookings={cateringBookings}
              onAddMenu={(m) => {
                onUpdateCateringMenu([{ id: `cm-${Date.now()}`, image: '/images/catering-bg.png', ...m }, ...cateringMenu]);
                onShowToast('Catering menu item added!');
              }}
              onEditMenu={(m) => {
                onUpdateCateringMenu(cateringMenu.map((x) => (x.id === m.id ? { ...x, ...m } : x)));
                onShowToast('Catering menu updated!');
              }}
              onDeleteMenu={(id) => {
                onUpdateCateringMenu(cateringMenu.filter((x) => x.id !== id));
                onShowToast('Catering item deleted');
              }}
            />
          )}

          {/* Staff Management /staff (image 47) */}
          {section === 'staff' && (
            <StaffAdmin
              staffList={staffList}
              onCreateStaff={(s) => {
                setStaffList((prev) => [s, ...prev]);
                onShowToast('Staff member added!');
              }}
              onDeleteStaff={(id) => {
                setStaffList((prev) => prev.filter((x) => x.id !== id));
                onShowToast('Staff removed');
              }}
            />
          )}

          {/* Customer Support (image 44 & 45) */}
          {section === 'support' && (
            <SupportAdmin
              tickets={tickets}
              onResolveTicket={(id, ans) => {
                onResolveTicket(id, ans);
                onShowToast(`Ticket ${id} resolved!`);
              }}
              supportMessages={supportMessages}
              onSendChat={(txt) => {
                const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const next = [...supportMessages, { id: `adm-${Date.now()}`, sender: 'admin', text: txt.trim(), time: nowTime }];
                setSupportMessages(next);
                try { localStorage.setItem('organic_bandi_support_chat', JSON.stringify(next)); } catch { /* ignore */ }
                onShowToast('Reply sent!');
              }}
            />
          )}

          {/* Ratings & Reviews (image 46) */}
          {section === 'reviews' && (
            <ReviewsAdmin
              reviews={reviews}
              onDeleteReview={(id) => {
                setSectionItems((p) => ({ ...p, reviews: p.reviews.filter((r) => r.id !== id) }));
                onShowToast('Review removed');
              }}
            />
          )}

          {/* Offers & Coupons (Proper Coupon Management) */}
          {section === 'offers' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><BadgePercent size={16} /> Offers &amp; Coupons ({coupons.length})</span>
                <button type="button" onClick={() => handleNavClick('dashboard')}>&larr; Dashboard</button>
              </div>

              <form className="adm-crud-form" onSubmit={handleSaveCoupon}>
                <input
                  required
                  value={cpnCode}
                  onChange={(e) => setCpnCode(e.target.value.toUpperCase())}
                  placeholder="Coupon Code (e.g. ORGANIC20)"
                  className="addr-input"
                />
                <select
                  value={cpnType}
                  onChange={(e) => setCpnType(e.target.value)}
                  className="addr-input"
                >
                  <option>Flat ₹</option>
                  <option>Percentage %</option>
                </select>
                <input
                  required
                  type="number"
                  value={cpnValue}
                  onChange={(e) => setCpnValue(e.target.value)}
                  placeholder="Discount Value"
                  className="addr-input"
                />
                <input
                  type="number"
                  value={cpnMinOrder}
                  onChange={(e) => setCpnMinOrder(e.target.value)}
                  placeholder="Min Order (₹)"
                  className="addr-input"
                />
                <input
                  type="date"
                  value={cpnExpiry}
                  onChange={(e) => setCpnExpiry(e.target.value)}
                  className="addr-input"
                />
                <input
                  value={cpnDesc}
                  onChange={(e) => setCpnDesc(e.target.value)}
                  placeholder="Offer description..."
                  className="addr-input"
                />
                <button type="submit" className="adm-grow-btn">
                  <PlusCircle size={14} /> {editingCouponId ? 'Update Coupon' : 'Create Coupon'}
                </button>
                {editingCouponId && (
                  <button
                    type="button"
                    className="adm-cancel-btn"
                    onClick={() => {
                      setEditingCouponId(null);
                      setCpnCode('');
                      setCpnValue('');
                      setCpnDesc('');
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>

              <div className="adm-table-list">
                {coupons.map((c) => (
                  <div key={c.id} className="adm-coupon-card">
                    <div className="adm-coupon-badge">
                      <Tag size={14} color="#3b7a1e" />
                      <span>{c.code}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong className="adm-row-title">
                        {c.discountType === 'Flat ₹' ? `₹${c.discountValue} OFF` : `${c.discountValue}% OFF`} &bull; Min ₹{c.minOrder}
                      </strong>
                      <div className="adm-sub">{c.desc} &bull; Valid till {c.expiry}</div>
                    </div>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-edit-btn"
                        onClick={() => {
                          setEditingCouponId(c.id);
                          setCpnCode(c.code);
                          setCpnType(c.discountType);
                          setCpnValue(String(c.discountValue));
                          setCpnMinOrder(String(c.minOrder));
                          setCpnExpiry(c.expiry);
                          setCpnDesc(c.desc);
                        }}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="adm-del-btn"
                        onClick={() => {
                          setCoupons((prev) => prev.filter((x) => x.id !== c.id));
                          onShowToast('Coupon deleted');
                        }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reports & Analytics (Calendar-wise Date Range + PDF & Excel Download) */}
          {section === 'reports' && (
            <div className="adm-stack">
              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <span><BarChart3 size={16} /> Store Reports &amp; Analytics</span>
                  <button type="button" onClick={() => handleNavClick('dashboard')}>&larr; Dashboard</button>
                </div>

                {/* Calendar Filter + PDF & Excel Export */}
                <div className="adm-rep-toolbar">
                  <div className="adm-rep-dates">
                    <label className="adm-modal-lbl">
                      <span>From Date</span>
                      <input
                        type="date"
                        value={repFrom}
                        onChange={(e) => setRepFrom(e.target.value)}
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>To Date</span>
                      <input
                        type="date"
                        value={repTo}
                        onChange={(e) => setRepTo(e.target.value)}
                        className="addr-input"
                      />
                    </label>
                  </div>
                  <div className="adm-rep-exports">
                    <button type="button" className="adm-edit-btn" style={{ padding: '8px 14px', fontSize: 12 }} onClick={handleDownloadPdf}>
                      <Download size={14} /> Download PDF
                    </button>
                    <button type="button" className="adm-grow-btn" onClick={handleDownloadExcel}>
                      <FileSpreadsheet size={14} /> Download Excel
                    </button>
                  </div>
                </div>

                <div className="adm-ba-grid">
                  <div className="adm-ba-box green">
                    <div className="adm-ba-val">₹3,80,250</div>
                    <div className="adm-ba-lbl">Gross Revenue</div>
                    <div className="adm-kpi-trend up">&uarr; 16%</div>
                  </div>
                  <div className="adm-ba-box cream">
                    <div className="adm-ba-val">₹3,29,950</div>
                    <div className="adm-ba-lbl">Net Profit</div>
                    <div className="adm-kpi-trend up">&uarr; 18%</div>
                  </div>
                  <div className="adm-ba-box green">
                    <div className="adm-ba-val">₹450</div>
                    <div className="adm-ba-lbl">Avg. Order Value</div>
                    <div className="adm-kpi-trend up">&uarr; 5%</div>
                  </div>
                  <div className="adm-ba-box cream">
                    <div className="adm-ba-val">4.8 / 5</div>
                    <div className="adm-ba-lbl">Customer Satisfaction</div>
                    <div className="adm-kpi-trend up">&uarr; 96% Positive</div>
                  </div>
                </div>
              </div>

              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <span>Category Revenue Breakdown</span>
                </div>
                <div className="adm-rep-bars">
                  {[
                    { name: 'Organic Groceries', pct: 42, amt: '₹1,59,705' },
                    { name: 'Oils, Ghee & Bottles', pct: 26, amt: '₹98,865' },
                    { name: 'Organic Snacks', pct: 16, amt: '₹60,840' },
                    { name: 'Organic Catering', pct: 16, amt: '₹60,840' },
                  ].map((row) => (
                    <div key={row.name} className="adm-rep-row">
                      <div className="adm-rep-top">
                        <strong>{row.name}</strong>
                        <span>{row.amt} ({row.pct}%)</span>
                      </div>
                      <div className="adm-rep-track">
                        <div className="adm-rep-fill" style={{ width: `${row.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Website Settings (image 48) */}
          {section === 'settings' && (
            <WebsiteSettingsAdmin
              settings={siteSettings}
              onSaveSettings={(next) => {
                onUpdateSettings(next);
                onShowToast('Website settings saved!');
              }}
              onPreviewSite={onExitAdmin}
            />
          )}

          {/* Remaining CRUD Sections (Orders) */}
          {!['dashboard', 'categories', 'products', 'customers', 'payments', 'catering', 'staff', 'support', 'reviews', 'reports', 'settings', 'offers'].includes(section) && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span>{activeNavMeta?.label} ({currentItems.length})</span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {section !== 'payments' && (
                    <button
                      type="button"
                      className="adm-grow-btn"
                      style={{ color: '#fff' }}
                      onClick={openUploadModal}
                    >
                      <PlusCircle size={14} /> Upload New
                    </button>
                  )}
                  <button type="button" onClick={() => handleNavClick('dashboard')}>&larr; Dashboard</button>
                </div>
              </div>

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
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="adm-del-btn"
                        onClick={() => handleDeleteItem(item.id)}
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
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handleImageFile(e, setFormImage)}
                  />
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
