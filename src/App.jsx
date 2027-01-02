import { useEffect, useRef, useState } from 'react';
import {
  X,
  Check,
  Search,
  Trash2,
  MapPin,
  ChevronDown,
  Tag,
  Coins,
  Headphones,
  FileText,
  ShieldCheck,
  LogOut,
  ShoppingCart,
  Home,
  ShoppingBag,
  Info,
  ChevronRight,
  Package,
  LayoutGrid,
  MapPinned,
  LifeBuoy,
} from 'lucide-react';
import './admin.css';
import SplashScreen from './components/SplashScreen';
import GlobalHeader from './components/GlobalHeader';
import BottomNav from './components/BottomNav';
import HomeView from './components/HomeView';
import CategoriesView from './components/CategoriesView';
import ShopView from './components/ShopView';
import OrdersView from './components/OrdersView';
import AccountView from './components/AccountView';
import ProductDetailView from './components/ProductDetailView';
import CategoryProductsView from './components/CategoryProductsView';
import TrackOrderView from './components/TrackOrderView';
import CheckoutView from './components/CheckoutView';
import LoginView from './components/LoginView';
import AboutView from './components/AboutView';
import ContactView from './components/ContactView';
import AddressView from './components/AddressView';
import SupportView from './components/SupportView';
import AdminPanel from './components/AdminPanel';
import CateringView, { DEFAULT_CATERING_MENU } from './components/CateringView';
import {
  openRazorpayPayment,
  fetchServerStore,
  saveServerStore,
  connectRealtimeSocket,
  getCustomerToken,
  setCustomerToken,
  getAdminToken,
  apiFetchCatalog,
  apiFetchCustomerMe,
  apiUpdateCustomerMe,
  apiSaveCustomerAddress,
  apiDeleteCustomerAddress,
  apiPlaceOrder,
  apiAdminFetchAll,
} from './utils/integrations';
import {
  ALL_CATEGORIES,
  AVAILABLE_COUPONS,
  BUSINESS_INFO,
  DEFAULT_REVIEWS,
  DELIVERY_LOCATIONS,
  PRODUCTS,
  SAVED_ADDRESSES,
  normalizeCategoryList,
  normalizeProductList,
} from './data/mockData';

export default function App() {
  const [resetParams, setResetParams] = useState(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const token = sp.get('resetToken') || '';
      const email = sp.get('email') || '';
      return { token, email };
    } catch {
      return { token: '', email: '' };
    }
  });
  const [activeTab, setActiveTab] = useState(() => (resetParams.token ? 'account' : 'home'));
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeCategoryPageId, setActiveCategoryPageId] = useState(null);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutItems, setCheckoutItems] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    try {
      if (new URLSearchParams(window.location.search).get('resetToken')) return false;
      return localStorage.getItem('organic_bandi_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const [location, setLocation] = useState(DELIVERY_LOCATIONS[0]);
  const [wishlist, setWishlist] = useState(['brown-rice', 'mixed-nuts', 'toor-dal', 'desi-ghee']);
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_products');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? normalizeProductList(parsed) : PRODUCTS;
    } catch {
      return PRODUCTS;
    }
  });
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_categories');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? normalizeCategoryList(parsed) : ALL_CATEGORIES;
    } catch {
      return ALL_CATEGORIES;
    }
  });
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_customers');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_payments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_reviews');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && parsed.length > 0 ? parsed : DEFAULT_REVIEWS;
    } catch {
      return DEFAULT_REVIEWS;
    }
  });
  const [addresses, setAddresses] = useState(SAVED_ADDRESSES);
  const [defaultAddressId, setDefaultAddressId] = useState(SAVED_ADDRESSES[0]?.id || 'addr-1');
  const [cateringMenu, setCateringMenu] = useState(DEFAULT_CATERING_MENU);
  const [cateringBookings, setCateringBookings] = useState([]);
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_tickets');
      return saved
        ? JSON.parse(saved)
        : [{ id: 'TKT-1042', subject: 'Delivery timing enquiry', status: 'Resolved', answer: 'Morning slot confirmed between 9 AM – 12 PM.' }];
    } catch {
      return [{ id: 'TKT-1042', subject: 'Delivery timing enquiry', status: 'Resolved', answer: 'Morning slot confirmed between 9 AM – 12 PM.' }];
    }
  });
  const [coupons, setCoupons] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_coupons');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return AVAILABLE_COUPONS.map((c, idx) => ({
      id: `cpn-${idx}`,
      code: c.code,
      discountType: 'Flat ₹',
      discountValue: c.discount,
      minOrder: idx === 1 ? 499 : 199,
      expiry: '2026-12-31',
      desc: c.desc,
      active: true,
    }));
  });
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      announcementText:
        '100% Pure Organic Farm-Fresh Groceries • Use Code ORGANIC20 for ₹20 OFF • Fresh A2 Desi Ghee & Wood-Pressed Oils • Book Organic Catering Today!',
      logo: '/images/logo-clean.png',
      heroImage: '/images/hero-bg.png',
      heroTitleGreen: '100% Organic',
      heroTitleBrown: 'Food & Groceries',
      heroSubtitle: 'Fresh • Natural • Healthy',
      footerAddress: BUSINESS_INFO.address,
      supportEmail: BUSINESS_INFO.email,
      instagram: BUSINESS_INFO.socials.instagram,
      facebook: BUSINESS_INFO.socials.facebook,
      youtube: BUSINESS_INFO.socials.youtube,
      whatsapp: BUSINESS_INFO.socials.whatsapp,
      privacyPolicy:
        'We only collect your delivery address and phone number to fulfill fresh organic deliveries and order updates. Your payment details are encrypted and never stored on our servers.',
      termsConditions:
        'All products sold on Organic Bandi are 100% certified organic and sourced directly from partner farms. Orders placed before 5 PM are eligible for next-day morning delivery across Hyderabad.',
      refundPolicy:
        'If any organic item arrives damaged or below quality standards, contact us within 24 hours of delivery for an instant replacement or full refund within 3–5 business days.',
    };
  });
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_profile');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    const savedAvatar = localStorage.getItem('organic_bandi_avatar');
    return {
      name: 'Customer',
      email: '',
      phone: '',
      avatar: savedAvatar || '/images/avatar-priya.jpg',
    };
  });
  const [modal, setModal] = useState(null);
  const [activeOrderModal, setActiveOrderModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');
  const [cartBump, setCartBump] = useState(false);
  const [realtimeStatus, setRealtimeStatus] = useState('polling');
  const [splashState, setSplashState] = useState('visible');
  const [isAdminMode, setIsAdminMode] = useState(
    () =>
      window.location.pathname.toLowerCase().startsWith('/admin') ||
      window.location.pathname.toLowerCase().startsWith('/staff') ||
      window.location.hash === '#admin' ||
      window.location.hash === '#staff'
  );
  const initialAdminSection =
    window.location.pathname.toLowerCase().startsWith('/staff') ||
    window.location.hash === '#staff'
      ? 'staff'
      : 'dashboard';

  useEffect(() => {
    // Preload essential hero & category images during splash (max 1.6s)
    const preloadUrls = [
      '/images/hero-bg.png',
      '/images/hero-slide-2.png',
      '/images/hero-slide-3.png',
      '/images/cat-fresh-food.jpg',
      '/images/cat-groceries.jpg',
      '/images/cat-snacks.jpg',
      '/images/cat-catering.jpg',
    ];
    preloadUrls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    const fadeTimer = setTimeout(() => setSplashState('fading'), 1250);
    const hideTimer = setTimeout(() => setSplashState('hidden'), 1600);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    if (splashState !== 'hidden') return undefined;

    const container = document.querySelector('.main-content');
    const targets = document.querySelectorAll(
      '.quick-cat-card, .product-card, .pd-rel-card, .trust-item, .catering-banner, .purity-section, .about-card, .contact-info-card, .contact-form-card, .order-card, .category-card, .rev-card, .faq-item, .section-header'
    );
    if (!targets.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { root: container || null, threshold: 0.05 }
    );

    targets.forEach((el, idx) => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
        el.style.setProperty('--reveal-delay', `${(idx % 6) * 45}ms`);
      }
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [splashState, activeTab, selectedCategory, selectedProduct, isLoggedIn]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleRaiseTicket = (subject) => {
    const newId = `TKT-${Math.floor(1043 + Math.random() * 900)}`;
    const next = [{ id: newId, subject, status: 'Open', answer: '', createdAt: new Date().toISOString() }, ...tickets];
    lastLocalMutationAtRef.current = Date.now();
    setTickets(next);
    try {
      localStorage.setItem('organic_bandi_tickets', JSON.stringify(next));
    } catch {
      // ignore
    }
    saveServerStore({ supportTickets: next }).catch(() => {});
    return newId;
  };

  const handleResolveTicket = (id, answer) => {
    const next = tickets.map((t) =>
      t.id === id ? { ...t, status: 'Resolved', answer } : t
    );
    lastLocalMutationAtRef.current = Date.now();
    setTickets(next);
    try {
      localStorage.setItem('organic_bandi_tickets', JSON.stringify(next));
    } catch {
      // ignore
    }
    saveServerStore({ supportTickets: next }).catch(() => {});
  };

  const handleUpdateSettings = (nextSettings) => {
    setSiteSettings(nextSettings);
    try {
      localStorage.setItem('organic_bandi_settings', JSON.stringify(nextSettings));
    } catch {
      // ignore
    }
  };

  const handleBookCatering = (booking) => {
    setCateringBookings((prev) => [booking, ...prev]);
    showToast(`Catering #${booking.id} booked with advance!`);
  };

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

  const handleSubmitReview = ({ name, rating, comment }) => {
    const newReview = {
      id: `rev-${Date.now()}`,
      name,
      rating,
      comment,
      status: 'approved',
    };
    setReviews((prev) => {
      const updated = [newReview, ...prev];
      try {
        localStorage.setItem('organic_bandi_reviews', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
    showToast('Thank you! Your review has been published.');
  };

  const triggerCartBump = () => {
    setCartBump(true);
    setTimeout(() => setCartBump(false), 550);
  };

  const handleAddToCart = (product, qty = 1) => {
    if (!isLoggedIn) {
      setSelectedProduct(null);
      setActiveTab('account');
      showToast('Please login first to use Cart');
      return;
    }
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.weight === product.weight
      );
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.weight === product.weight
            ? { ...item, qty: item.qty + qty }
            : item
        );
      }
      return [...prev, { ...product, qty }];
    });
    triggerCartBump();
    showToast(`${product.name} (${product.weight}) added to cart`);
  };

  const handleAddMultipleToCart = (entries) => {
    if (!entries.length) return;
    if (!isLoggedIn) {
      setSelectedProduct(null);
      setActiveTab('account');
      showToast('Please login first to use Cart');
      return;
    }
    setCart((prev) => {
      const next = [...prev];
      entries.forEach(({ product, qty }) => {
        const idx = next.findIndex(
          (item) => item.id === product.id && item.weight === product.weight
        );
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        } else {
          next.push({ ...product, qty });
        }
      });
      return next;
    });
    triggerCartBump();
    showToast(`${entries.length} products added to cart!`);
  };

  const handleUpdateCartQty = (key, delta) => {
    const updater = (list) =>
      list.map((item) =>
        `${item.id}__${item.weight}` === key
          ? { ...item, qty: Math.max(1, item.qty + delta) }
          : item
      );
    setCheckoutItems((prev) => (prev ? updater(prev) : prev));
    setCart((prev) => updater(prev));
  };

  const handleRemoveCheckoutItem = (key) => {
    const filterer = (list) =>
      list.filter((item) => `${item.id}__${item.weight}` !== key);
    setCheckoutItems((prev) => (prev ? filterer(prev) : prev));
    setCart((prev) => filterer(prev));
  };

  const handleSaveAddress = (newAddr, makeDefault) => {
    setAddresses((prev) => {
      const exists = prev.some((a) => a.id === newAddr.id);
      return exists
        ? prev.map((a) => (a.id === newAddr.id ? newAddr : a))
        : [newAddr, ...prev];
    });
    if (makeDefault) {
      setDefaultAddressId(newAddr.id);
      setLocation(newAddr.address);
    }
    if (getCustomerToken()) {
      apiSaveCustomerAddress({
        id: newAddr.id,
        label: newAddr.label,
        address: newAddr.address,
        isDefault: makeDefault,
      }).catch(() => {});
    }
  };

  const handleDeleteAddress = (id) => {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (id === defaultAddressId && next[0]) {
        setDefaultAddressId(next[0].id);
        setLocation(next[0].address);
      }
      return next;
    });
    if (getCustomerToken()) {
      apiDeleteCustomerAddress(id).catch(() => {});
    }
    showToast('Address removed');
  };

  const registerOrUpdateCustomer = ({ name, email, phone, avatar }) => {
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setCustomers((prev) => {
      const idx = prev.findIndex(
        (c) => (email && c.email === email) || (phone && c.phone === phone)
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          title: name || copy[idx].title,
          email: email || copy[idx].email,
          phone: phone || copy[idx].phone,
          image: avatar || copy[idx].image,
        };
        return copy;
      }
      return [
        {
          id: `cust-${Date.now()}`,
          title: name || 'New Customer',
          phone: phone || 'Not added',
          email: email || '',
          orders: 0,
          spent: '₹0',
          type: 'New',
          lastOrder: nowStr,
          active: true,
          image: avatar || '/images/avatar-priya.jpg',
        },
        ...prev,
      ];
    });
  };

  const handleLogin = (payload) => {
    setIsLoggedIn(true);
    try {
      localStorage.setItem('organic_bandi_logged_in', 'true');
    } catch { /* ignore */ }
    if (payload && typeof payload === 'object') {
      const nextProfile = {
        name: payload.name || profile.name || 'Customer',
        email: payload.email || profile.email || '',
        phone: payload.phone || (payload.email === profile.email ? profile.phone : ''),
        avatar: payload.avatar || profile.avatar || '/images/avatar-priya.jpg',
      };
      setProfile(nextProfile);
      try {
        localStorage.setItem('organic_bandi_profile', JSON.stringify(nextProfile));
      } catch { /* ignore */ }
      registerOrUpdateCustomer(nextProfile);
      showToast(`Welcome, ${nextProfile.name}!`);
      return;
    }
    const identifier = String(payload || '');
    const nextProfile = identifier.includes('@')
      ? { ...profile, email: identifier }
      : { ...profile, phone: identifier || profile.phone };
    setProfile(nextProfile);
    try {
      localStorage.setItem('organic_bandi_profile', JSON.stringify(nextProfile));
    } catch { /* ignore */ }
    registerOrUpdateCustomer(nextProfile);
    showToast('Logged in successfully!');
  };

  const commitOrderAfterPayment = (itemsList, totalPayable, rzpRes, paymentLabel = 'Razorpay (Test)', orderAddress) => {
    const orderId = `OB${Math.floor(10000 + Math.random() * 89999)}`;
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const payId = rzpRes?.razorpay_payment_id || (paymentLabel === 'COD' ? `COD_${Date.now()}` : `pay_test_${Date.now()}`);
    const newOrder = {
      id: orderId,
      customer: profile.name || 'Customer',
      phone: profile.phone || '+91 8179993229',
      email: profile.email || 'customer@organicbandi.in',
      location: orderAddress || location,
      date: nowStr,
      status: 'Pending',
      payment: paymentLabel,
      razorpayPaymentId: payId,
      amount: totalPayable,
      items: itemsList.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, image: i.image })),
      mainImage: itemsList[0]?.image || '/images/prod-brown-rice.jpg',
      thumbs: itemsList.slice(1, 4).map((i) => i.image),
      extraCount: Math.max(0, itemsList.length - 4),
      total: `₹${totalPayable}`,
      subtitle: `(${itemsList.reduce((s, i) => s + i.qty, 0)} Items)`,
      actionLabel: 'Order Details',
      actionIcon: 'clock',
    };
    setOrders((prev) => [newOrder, ...prev]);

    // Deduct ordered quantities from live product/variant stock
    setProducts((prev) =>
      prev.map((prod) => {
        const orderedQty = itemsList
          .filter((it) => it.id === prod.id)
          .reduce((sum, it) => sum + Number(it.qty || 1), 0);
        if (!orderedQty) return prod;
        const currentStock = prod.stock !== undefined ? Number(prod.stock) : 50;
        const nextStock = Math.max(0, currentStock - orderedQty);
        const nextVariants = Array.isArray(prod.variants)
          ? prod.variants.map((v) => {
              const vOrdered = itemsList
                .filter((it) => it.id === prod.id && (it.weight === v.label || it.weight === v.key))
                .reduce((s, it) => s + Number(it.qty || 1), 0);
              if (!vOrdered) return v;
              return { ...v, stock: Math.max(0, Number(v.stock ?? 50) - vOrdered) };
            })
          : prod.variants;
        return { ...prod, stock: nextStock, variants: nextVariants };
      })
    );

    const newPayment = {
      id: `pay-${Date.now()}`,
      txnId: payId,
      customer: profile.name || 'Customer',
      amount: totalPayable,
      method: paymentLabel,
      status: paymentLabel === 'COD' ? 'Pending' : 'Paid',
      date: nowStr,
      title: `TXN ${payId} • ₹${totalPayable}`,
      subtitle: `${paymentLabel} • #${orderId}`,
      image: itemsList[0]?.image || '/images/prod-brown-rice.jpg',
    };
    setPayments((prev) => [newPayment, ...prev]);

    setCustomers((prev) => {
      const idx = prev.findIndex((c) => c.phone === profile.phone || c.email === profile.email);
      if (idx >= 0) {
        const copy = [...prev];
        const prevOrders = Number(copy[idx].orders || 0) + 1;
        const prevSpent = Number(String(copy[idx].spent || '0').replace(/[^0-9.]/g, '')) || 0;
        copy[idx] = {
          ...copy[idx],
          orders: prevOrders,
          spent: `₹${(prevSpent + totalPayable).toLocaleString('en-IN')}`,
          type: prevOrders >= 3 ? 'Loyal' : 'Returning',
          lastOrder: nowStr,
        };
        return copy;
      }
      return [
        {
          id: `cust-${Date.now()}`,
          title: profile.name || 'Customer',
          phone: profile.phone || '+91 8179993229',
          email: profile.email || 'customer@organicbandi.in',
          orders: 1,
          spent: `₹${totalPayable.toLocaleString('en-IN')}`,
          type: 'New',
          lastOrder: nowStr,
          active: true,
          image: profile.avatar || '/images/avatar-priya.jpg',
        },
        ...prev,
      ];
    });
    return orderId;
  };

  const handleOpenProduct = (product) => {
    setCheckoutItems(null);
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuyNow = (product, qty = 1) => {
    if (!isLoggedIn) {
      setSelectedProduct(null);
      setActiveTab('account');
      showToast('Please login first to place an order');
      return;
    }
    setSelectedProduct(null);
    setCheckoutItems([{ ...product, qty }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToCheckout = () => {
    if (cart.length === 0) return;
    setModal(null);
    setSelectedProduct(null);
    setCheckoutItems(cart);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckoutPlaceOrder = async (summary, markConfirmed) => {
    const { totalPayable, address, paymentMode, upi } = summary;
    const itemsToOrder = checkoutItems || cart;
    const idempotencyKey = `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const finalizeOrder = async (rzpRes, payLabel) => {
      if (getCustomerToken()) {
        try {
          const apiRes = await apiPlaceOrder({
            items: itemsToOrder,
            deliveryAddress: address || location,
            deliveryPhone: profile.phone,
            paymentMethod: payLabel,
            razorpayPaymentId: rzpRes?.razorpay_payment_id || '',
            idempotencyKey,
          });
          if (apiRes.ok && apiRes.order) {
            setOrders((prev) => {
              const withoutDup = prev.filter((o) => o.id !== apiRes.order.id);
              return [apiRes.order, ...withoutDup];
            });
            setCart([]);
            markConfirmed?.(true);
            showToast(`Order #${apiRes.order.id} confirmed!`);
            return;
          }
          if (apiRes.status && apiRes.status >= 400 && apiRes.status < 500) {
            markConfirmed?.(false);
            showToast(apiRes.error || 'Could not place order.');
            return;
          }
        } catch { /* fallback if backend unreachable */ }
      }
      const orderId = commitOrderAfterPayment(itemsToOrder, totalPayable, rzpRes, payLabel, address);
      setCart([]);
      markConfirmed?.(true);
      showToast(`${payLabel} Order #${orderId} placed!`);
    };

    if (paymentMode === 'COD') {
      await finalizeOrder(null, 'COD');
      return;
    }
    openRazorpayPayment({
      amount: totalPayable,
      customerName: profile.name,
      customerEmail: profile.email,
      customerPhone: profile.phone,
      description: `Organic Bandi Order (${itemsToOrder.length} items)`,
      onSuccess: (rzpRes) => finalizeOrder(rzpRes, upi || 'Razorpay (UPI)'),
      onFailure: (msg) => {
        markConfirmed?.(false);
        showToast(msg || 'Payment cancelled');
      },
    });
  };

  const handleSelectCategory = (catId) => {
    setSelectedProduct(null);
    setCheckoutItems(null);
    if (catId === 'catering') {
      setActiveCategoryPageId(null);
      setActiveTab('catering');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!catId || catId === 'all') {
      setActiveCategoryPageId(null);
      setSelectedCategory('all');
      setActiveTab('shop');
      return;
    }
    setSelectedCategory(catId);
    setActiveCategoryPageId(catId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab) => {
    setSelectedProduct(null);
    setCheckoutItems(null);
    setActiveCategoryPageId(null);
    setTrackingOrder(null);
    setActiveTab(tab);
  };

  const handleOrderAction = (order) => {
    if (order.actionLabel === 'Buy Again') {
      handleAddToCart(PRODUCTS[0], 1);
      setActiveTab('shop');
    } else {
      setActiveOrderModal(order);
      setModal('orderDetail');
    }
  };

  const searchResults = products.filter((p) =>
    p.active !== false && p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const storeHydratedRef = useRef(false);
  const skipRemoteSaveRef = useRef(false);
  const lastLocalMutationAtRef = useRef(0);

  const applyRemoteStore = (remote, { includeCatalog = true } = {}) => {
    if (!remote) return;
    if (Date.now() - lastLocalMutationAtRef.current < 15000) return;

    let changed = false;
    const nextProds =
      includeCatalog && Array.isArray(remote.products) && remote.products.length
        ? normalizeProductList(remote.products)
        : null;
    const nextCats =
      includeCatalog && Array.isArray(remote.categories) && remote.categories.length
        ? normalizeCategoryList(remote.categories)
        : null;
    const nextOrds = Array.isArray(remote.orders) ? remote.orders : null;
    const nextCusts = Array.isArray(remote.customers) ? remote.customers : null;
    const nextPays = Array.isArray(remote.payments) ? remote.payments : null;
    const nextCoupons = Array.isArray(remote.coupons) ? remote.coupons : null;
    const nextTickets = Array.isArray(remote.supportTickets) ? remote.supportTickets : null;

    if (nextProds && JSON.stringify(prevStoreRef.current.products) !== JSON.stringify(nextProds)) {
      changed = true;
      setProducts(nextProds);
    }
    if (nextCats && JSON.stringify(prevStoreRef.current.categories) !== JSON.stringify(nextCats)) {
      changed = true;
      setCategories(nextCats);
    }
    if (nextOrds && JSON.stringify(prevStoreRef.current.orders) !== JSON.stringify(nextOrds)) {
      changed = true;
      setOrders(nextOrds);
    }
    if (nextCusts && JSON.stringify(prevStoreRef.current.customers) !== JSON.stringify(nextCusts)) {
      changed = true;
      setCustomers(nextCusts);
    }
    if (nextPays && JSON.stringify(prevStoreRef.current.payments) !== JSON.stringify(nextPays)) {
      changed = true;
      setPayments(nextPays);
    }
    if (nextCoupons && JSON.stringify(prevStoreRef.current.coupons) !== JSON.stringify(nextCoupons)) {
      changed = true;
      setCoupons(nextCoupons);
    }
    if (nextTickets && JSON.stringify(prevStoreRef.current.tickets) !== JSON.stringify(nextTickets)) {
      changed = true;
      setTickets(nextTickets);
    }
    if (changed) {
      skipRemoteSaveRef.current = true;
    }
  };

  const prevStoreRef = useRef({ products, categories, orders, customers, payments, coupons, tickets });

  useEffect(() => {
    try {
      localStorage.setItem('organic_bandi_products', JSON.stringify(products));
      localStorage.setItem('organic_bandi_categories', JSON.stringify(categories));
      localStorage.setItem('organic_bandi_orders', JSON.stringify(orders));
      localStorage.setItem('organic_bandi_customers', JSON.stringify(customers));
      localStorage.setItem('organic_bandi_payments', JSON.stringify(payments));
      localStorage.setItem('organic_bandi_coupons', JSON.stringify(coupons));
      localStorage.setItem('organic_bandi_tickets', JSON.stringify(tickets));
      if (skipRemoteSaveRef.current) {
        skipRemoteSaveRef.current = false;
        prevStoreRef.current = { products, categories, orders, customers, payments, coupons, tickets };
        return;
      }
      if (storeHydratedRef.current) {
        const patch = {};
        if (prevStoreRef.current.products !== products) patch.products = products;
        if (prevStoreRef.current.categories !== categories) patch.categories = categories;
        if (prevStoreRef.current.orders !== orders) patch.orders = orders;
        if (prevStoreRef.current.customers !== customers) patch.customers = customers;
        if (prevStoreRef.current.payments !== payments) patch.payments = payments;
        if (prevStoreRef.current.coupons !== coupons) patch.coupons = coupons;
        if (prevStoreRef.current.tickets !== tickets) patch.supportTickets = tickets;
        if (Object.keys(patch).length > 0) {
          lastLocalMutationAtRef.current = Date.now();
          saveServerStore(patch).then((res) => {
            if (isAdminMode && res?.needsEnvVars) {
              showToast('Set AWS S3 keys in Vercel Env Vars for cross-device sync');
            }
          });
        }
      }
      prevStoreRef.current = { products, categories, orders, customers, payments, coupons, tickets };
    } catch { /* ignore */ }
  }, [products, categories, orders, customers, payments, coupons, tickets]);

  const syncFromEc2Backend = async () => {
    try {
      const cat = await apiFetchCatalog();
      if (cat.products?.length) {
        skipRemoteSaveRef.current = true;
        setProducts(cat.products);
      }
      if (cat.categories?.length) {
        skipRemoteSaveRef.current = true;
        setCategories(cat.categories);
      }
      if (isAdminMode && getAdminToken()) {
        const adm = await apiAdminFetchAll();
        if (adm) {
          skipRemoteSaveRef.current = true;
          setOrders(adm.orders);
          setCustomers(adm.customers);
          setPayments(adm.payments);
        }
      } else if (!isAdminMode && getCustomerToken()) {
        const me = await apiFetchCustomerMe();
        if (me.ok && me.customer) {
          skipRemoteSaveRef.current = true;
          setProfile((p) => ({
            ...p,
            name: me.customer.fullName || p.name,
            email: me.customer.email || p.email,
            phone: me.customer.phone ?? p.phone,
            avatar: me.customer.avatar || p.avatar,
          }));
          if (Array.isArray(me.orders)) setOrders(me.orders);
          if (Array.isArray(me.addresses) && me.addresses.length) setAddresses(me.addresses);
        }
      }
    } catch { /* fallback to S3/localStorage */ }
  };

  useEffect(() => {
    let mounted = true;
    syncFromEc2Backend();
    fetchServerStore().then((remote) => {
      if (!mounted) return;
      if (remote) applyRemoteStore(remote);
      storeHydratedRef.current = true;
    });
    const activeToken = isAdminMode ? getAdminToken() : getCustomerToken();
    const disconnectSocket = connectRealtimeSocket({
      token: activeToken,
      onStatusChange: (st) => mounted && setRealtimeStatus(st),
      onReconnectSync: () => mounted && syncFromEc2Backend(),
      onEvents: {
        'customer:created': (cust) => {
          if (!mounted || !cust) return;
          skipRemoteSaveRef.current = true;
          setCustomers((prev) => [cust, ...prev.filter((c) => c.id !== cust.id)]);
          if (isAdminMode) showToast(`New customer registered: ${cust.title}`);
        },
        'customer:updated': (cust) => {
          if (!mounted || !cust) return;
          skipRemoteSaveRef.current = true;
          setCustomers((prev) => {
            const exists = prev.some((c) => c.id === cust.id);
            return exists ? prev.map((c) => (c.id === cust.id ? cust : c)) : [cust, ...prev];
          });
          if (!isAdminMode && cust.email === profile.email) {
            setProfile((p) => ({ ...p, name: cust.fullName || p.name, phone: cust.phone ?? p.phone }));
          }
        },
        'order:created': (ord) => {
          if (!mounted || !ord) return;
          skipRemoteSaveRef.current = true;
          setOrders((prev) => [ord, ...prev.filter((o) => o.id !== ord.id)]);
          if (isAdminMode) showToast(`New order #${ord.id} received!`);
        },
        'order:updated': (ord) => {
          if (!mounted || !ord) return;
          skipRemoteSaveRef.current = true;
          if (ord.deletedId) {
            setOrders((prev) => prev.filter((o) => o.id !== ord.deletedId));
          } else {
            setOrders((prev) => prev.map((o) => (o.id === ord.id ? ord : o)));
          }
        },
        'order:status_changed': (ord) => {
          if (!mounted || !ord) return;
          skipRemoteSaveRef.current = true;
          setOrders((prev) => prev.map((o) => (o.id === ord.id ? ord : o)));
          if (!isAdminMode) showToast(`Order #${ord.id} is now ${ord.status}`);
        },
        'payment:updated': () => {
          if (mounted && isAdminMode) syncFromEc2Backend();
        },
        'product:updated': () => {
          if (mounted) apiFetchCatalog().then((c) => {
            if (c.products?.length) { skipRemoteSaveRef.current = true; setProducts(c.products); }
            if (c.categories?.length) { skipRemoteSaveRef.current = true; setCategories(c.categories); }
          });
        },
      },
    });
    const onStorage = (e) => {
      if (['organic_bandi_products', 'organic_bandi_categories', 'organic_bandi_orders'].includes(e.key)) {
        try {
          skipRemoteSaveRef.current = true;
          if (e.key === 'organic_bandi_products' && e.newValue) setProducts(JSON.parse(e.newValue));
          if (e.key === 'organic_bandi_categories' && e.newValue) setCategories(JSON.parse(e.newValue));
          if (e.key === 'organic_bandi_orders' && e.newValue) setOrders(JSON.parse(e.newValue));
        } catch { /* ignore */ }
      }
    };
    window.addEventListener('storage', onStorage);
    let ch = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        ch = new BroadcastChannel('organic_bandi_sync');
        ch.onmessage = (ev) => {
          if (ev.data?.type === 'STORE_UPDATED' && ev.data.payload) {
            applyRemoteStore(ev.data.payload);
          }
        };
      }
    } catch { /* ignore */ }
    const onFocusSync = () => {
      if (Date.now() - lastLocalMutationAtRef.current < 15000) return;
      fetchServerStore().then((remote) => {
        if (mounted && remote) applyRemoteStore(remote, { includeCatalog: !isAdminMode });
      });
    };
    window.addEventListener('focus', onFocusSync);

    const pollTimer = setInterval(() => {
      if (Date.now() - lastLocalMutationAtRef.current < 15000) return;
      fetchServerStore().then((remote) => {
        if (mounted && remote) applyRemoteStore(remote, { includeCatalog: !isAdminMode });
      });
    }, 10000);

    return () => {
      mounted = false;
      disconnectSocket();
      clearInterval(pollTimer);
      window.removeEventListener('focus', onFocusSync);
      window.removeEventListener('storage', onStorage);
      ch?.close();
    };
  }, [isAdminMode, isLoggedIn]);

  if (isAdminMode) {
    return (
      <>
        <AdminPanel
          initialSection={initialAdminSection}
          realtimeStatus={realtimeStatus}
          onRefreshLive={syncFromEc2Backend}
          products={products}
          onUpdateProducts={setProducts}
          categories={categories}
          onUpdateCategories={setCategories}
          orders={orders}
          onUpdateOrders={setOrders}
          customers={customers}
          onUpdateCustomers={setCustomers}
          payments={payments}
          reviews={reviews}
          tickets={tickets}
          onResolveTicket={handleResolveTicket}
          coupons={coupons}
          onUpdateCoupons={setCoupons}
          cateringMenu={cateringMenu}
          onUpdateCateringMenu={setCateringMenu}
          cateringBookings={cateringBookings}
          siteSettings={siteSettings}
          onUpdateSettings={handleUpdateSettings}
          onExitAdmin={() => {
            setIsAdminMode(false);
            window.history.replaceState(null, '', '/');
          }}
          onShowToast={showToast}
        />
        {toast && <div className="toast-banner">{toast}</div>}
      </>
    );
  }

  const isShowingLogin =
    !isLoggedIn &&
    !checkoutItems &&
    !selectedProduct &&
    ['orders', 'account', 'addresses'].includes(activeTab);

  return (
    <div className="app-shell">
      {splashState !== 'hidden' && (
        <SplashScreen fadingOut={splashState === 'fading'} />
      )}

      <GlobalHeader
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        activeTab={activeTab}
        location={location}
        isLoggedIn={isLoggedIn}
        hideActions={isShowingLogin}
        hideCart={!isLoggedIn}
        hideSearch={activeTab === 'categories' && !activeCategoryPageId && !selectedProduct && !trackingOrder}
        logoSrc={siteSettings.logo}
        announcementText={siteSettings.announcementText}
        onNavigate={handleNavigate}
        onOpenLocation={() => setModal('location')}
        onOpenMenu={() => setModal('menu')}
        onOpenSearch={() => setModal('search')}
        onOpenWishlist={() => setModal('wishlist')}
        onOpenCart={() => {
          if (!isLoggedIn) {
            handleNavigate('account');
            showToast('Please login first to view My Cart');
            return;
          }
          setModal('cart');
        }}
        onLogoClick={() => handleNavigate('home')}
      />

      <main className="main-content">
        {checkoutItems ? (
          <CheckoutView
            items={checkoutItems}
            addresses={addresses}
            selectedAddressId={defaultAddressId}
            coupons={coupons}
            onSelectAddress={(id) => {
              setDefaultAddressId(id);
              const found = addresses.find((a) => a.id === id);
              if (found) setLocation(found.address);
            }}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCheckoutItem}
            onAddMoreItems={() => {
              setCheckoutItems(null);
              handleNavigate('shop');
            }}
            onManageAddresses={() => {
              setCheckoutItems(null);
              handleNavigate('addresses');
            }}
            onPlaceOrder={handleCheckoutPlaceOrder}
            onBack={() => setCheckoutItems(null)}
            onViewOrders={() => {
              setCheckoutItems(null);
              handleNavigate('orders');
            }}
            onShowToast={showToast}
          />
        ) : selectedProduct ? (
          <ProductDetailView
            product={selectedProduct}
            products={products}
            isWishlisted={wishlist.includes(selectedProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onAddMultipleToCart={handleAddMultipleToCart}
            onBuyNow={handleBuyNow}
            onSelectProduct={handleOpenProduct}
            onViewAll={() => handleNavigate('shop')}
          />
        ) : trackingOrder ? (
          <TrackOrderView
            order={orders.find((o) => o.id === trackingOrder.id) || trackingOrder}
            onBack={() => setTrackingOrder(null)}
          />
        ) : activeCategoryPageId ? (
          <CategoryProductsView
            category={categories.find((c) => c.id === activeCategoryPageId)}
            categoryId={activeCategoryPageId}
            products={products}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleOpenProduct}
            onBack={() => setActiveCategoryPageId(null)}
            onOpenCategories={() => {
              setActiveCategoryPageId(null);
              setActiveTab('categories');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBrowseAll={() => {
              setActiveCategoryPageId(null);
              setSelectedCategory('all');
              setActiveTab('shop');
            }}
          />
        ) : (
          <>
            {activeTab !== 'account' && (
              <button className="location-bar" onClick={() => setModal('location')}>
                <MapPin size={15} color="#795548" fill="#795548" stroke="#ffffff" strokeWidth={1.6} />
                <span>Deliver to {location}</span>
                <ChevronDown size={14} color="#5d4037" />
              </button>
            )}

            {activeTab === 'home' && (
              <button
                type="button"
                className="mobile-home-search-bar"
                onClick={() => setModal('search')}
                aria-label="Search for organic products"
              >
                <Search size={16} color="#795548" />
                <span>Search for organic products...</span>
              </button>
            )}

            {activeTab === 'home' && (
              <HomeView
                products={products}
                categories={categories}
                wishlist={wishlist}
                reviews={reviews}
                siteSettings={siteSettings}
                onSubmitReview={handleSubmitReview}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onSelectProduct={handleOpenProduct}
                onNavigate={handleNavigate}
                onSelectCategory={handleSelectCategory}
                onOpenCatering={() => handleNavigate('catering')}
                onOpenPolicy={(policyId) => setModal(policyId)}
              />
            )}

            {activeTab === 'catering' && (
              <CateringView
                cateringMenu={cateringMenu}
                onBookCatering={handleBookCatering}
                onBack={() => handleNavigate('home')}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'about' && (
              <AboutView
                onNavigateShop={() => handleNavigate('shop')}
                onContactUs={() => handleNavigate('contact')}
              />
            )}

            {activeTab === 'contact' && (
              <ContactView onShowToast={showToast} />
            )}

            {activeTab === 'categories' && (
              <CategoriesView
                categories={categories}
                onSelectCategory={handleSelectCategory}
                onOpenCatering={() => handleSelectCategory('catering')}
              />
            )}

            {activeTab === 'shop' && (
              <ShopView
                products={products}
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onSelectProduct={handleOpenProduct}
              />
            )}

            {activeTab === 'orders' && (
              isLoggedIn ? (
                <OrdersView
                  orders={orders}
                  onOrderAction={handleOrderAction}
                  onTrackOrder={(ord) => {
                    setTrackingOrder(ord);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ) : (
                <LoginView
                  onLogin={handleLogin}
                  initialResetToken={resetParams.token}
                  initialResetEmail={resetParams.email}
                  onClearReset={() => {
                    setResetParams({ token: '', email: '' });
                    window.history.replaceState(null, '', '/');
                  }}
                />
              )
            )}

            {activeTab === 'account' && (
              isLoggedIn ? (
                <AccountView
                  profile={profile}
                  ordersCount={orders.length}
                  wishlistCount={wishlist.length}
                  onEditProfile={() => setModal('editProfile')}
                  onChangeAvatar={handleChangeAvatar}
                  onNavigate={handleNavigate}
                  onOpenSection={(sectionId) => {
                    if (sectionId === 'addresses') {
                      handleNavigate('addresses');
                    } else if (sectionId === 'support') {
                      handleNavigate('support');
                    } else {
                      setModal(sectionId);
                    }
                  }}
                  onShowToast={showToast}
                />
              ) : (
                <LoginView
                  onLogin={handleLogin}
                  initialResetToken={resetParams.token}
                  initialResetEmail={resetParams.email}
                  onClearReset={() => {
                    setResetParams({ token: '', email: '' });
                    window.history.replaceState(null, '', '/');
                  }}
                />
              )
            )}

            {activeTab === 'addresses' && (
              isLoggedIn ? (
                <AddressView
                  addresses={addresses}
                  defaultAddressId={defaultAddressId}
                  onSaveAddress={handleSaveAddress}
                  onDeleteAddress={handleDeleteAddress}
                  onSetDefault={(id) => {
                    setDefaultAddressId(id);
                    const found = addresses.find((a) => a.id === id);
                    if (found) setLocation(found.address);
                    showToast('Default delivery address updated');
                  }}
                  onBack={() => handleNavigate('home')}
                  onShowToast={showToast}
                />
              ) : (
                <LoginView
                  onLogin={handleLogin}
                  initialResetToken={resetParams.token}
                  initialResetEmail={resetParams.email}
                  onClearReset={() => {
                    setResetParams({ token: '', email: '' });
                    window.history.replaceState(null, '', '/');
                  }}
                />
              )
            )}

            {activeTab === 'support' && (
              <SupportView
                tickets={tickets}
                onRaiseTicket={handleRaiseTicket}
                onBack={() => handleNavigate('home')}
                onOpenOrders={() => handleNavigate('orders')}
                onShowToast={showToast}
              />
            )}
          </>
        )}
      </main>

      <BottomNav activeTab={activeTab} onChangeTab={handleNavigate} />

      {/* Hanging Floating Cart Icon */}
      {isLoggedIn && cartCount > 0 && !checkoutItems && !isShowingLogin && (
        <button
          type="button"
          className={`floating-cart-btn ${cartBump ? 'bump' : ''}`}
          onClick={() => setModal('cart')}
          aria-label={`Open cart with ${cartCount} items`}
        >
          <span className="fc-icon-wrap">
            <ShoppingCart size={20} color="#fffa9c" />
            <span className="fc-badge">{cartCount}</span>
          </span>
          <span className="fc-meta">
            <span className="fc-label">Cart</span>
            <span className="fc-total">₹{cart.reduce((s, i) => s + i.price * i.qty, 0)}</span>
          </span>
        </button>
      )}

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
                {modal === 'addresses' && 'Saved Addresses'}
                {modal === 'wishlist' && `My Wishlist (${wishlistedProducts.length})`}
                {modal === 'coupons' && 'My Coupons'}
                {modal === 'rewards' && 'Reward Points'}
                {modal === 'support' && 'Help & Support'}
                {modal === 'terms' && 'Terms & Conditions'}
                {modal === 'privacy' && 'Privacy Policy'}
                {modal === 'refund' && 'Refund & Return Policy'}
                {modal === 'logout' && 'Logout'}
                {modal === 'orderDetail' && `Order #${activeOrderModal?.id}`}
              </div>
              <button onClick={() => setModal(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {modal === 'notifications' && (
              !isLoggedIn ? (
                <div style={{ textAlign: 'center', padding: '18px 10px' }}>
                  <p style={{ fontSize: 13, color: '#5c310a', marginBottom: 12, fontWeight: 600 }}>
                    Please login to view your order notifications.
                  </p>
                  <button
                    type="button"
                    className="add-cart-btn"
                    style={{ maxWidth: 200, margin: '0 auto', padding: '10px 16px' }}
                    onClick={() => {
                      setModal(null);
                      handleNavigate('account');
                    }}
                  >
                    Login to Organic Bandi
                  </button>
                </div>
              ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                    }
                    style={{ fontSize: 12, fontWeight: 600, color: '#5c310a' }}
                  >
                    Mark all as read
                  </button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((item) => (item.id === n.id ? { ...item, unread: false } : item))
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
                      <Bell size={16} color="#5c310a" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#231f20' }}>{n.title}</span>
                        <span style={{ fontSize: 10.5, color: '#66635c' }}>{n.time}</span>
                      </div>
                      <p style={{ fontSize: 11.5, color: '#5b564e', marginTop: 2 }}>{n.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              )
            )}

            {modal === 'location' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {DELIVERY_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      setLocation(loc);
                      setModal(null);
                      showToast('Delivery location updated');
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
                    {cart.map((item) => {
                      const key = `${item.id}__${item.weight}`;
                      return (
                        <div
                          key={key}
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
                            <div style={{ fontSize: 11.5, color: '#5c6356' }}>
                              {item.weight} &bull; ₹{item.price} &times; {item.qty} = <strong>₹{item.price * item.qty}</strong>
                            </div>
                          </div>
                          <div className="co-qty-pill" style={{ padding: '2px 6px', gap: 6 }}>
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQty(key, -1)}
                              aria-label="Decrease"
                            >
                              -
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQty(key, 1)}
                              aria-label="Increase"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() =>
                              setCart((prev) =>
                                prev.filter((c) => `${c.id}__${c.weight}` !== key)
                              )
                            }
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} color="#d62d26" />
                          </button>
                        </div>
                      );
                    })}
                    <button
                      className="add-cart-btn"
                      style={{ marginTop: 6, padding: '10px 14px', fontSize: 13.5 }}
                      onClick={handleProceedToCheckout}
                    >
                      Proceed to Checkout &bull; ₹{cart.reduce((s, i) => s + i.price * i.qty, 0)}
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
                      onClick={() => {
                        setModal(null);
                        handleOpenProduct(p);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 8,
                        border: '1px solid #ece6d5',
                        borderRadius: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <img src={p.image} alt={p.name} style={{ width: 46, height: 46, objectFit: 'contain' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: '#66635c' }}>
                          {p.weight} &bull; ₹{p.price}
                        </div>
                      </div>
                      <button
                        className="order-action-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(p);
                        }}
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modal === 'menu' && (
              <div className="grand-menu-wrap">
                <div className="grand-menu-brand">
                  <img
                    src="/images/logo-clean.png"
                    onError={(e) => {
                      e.currentTarget.src = '/images/logo.png';
                    }}
                    alt="Organic Bandi"
                    className="grand-menu-logo"
                  />
                  <div>
                    <div className="grand-menu-title">Organic Bandi</div>
                    <div className="grand-menu-sub">Purity First. Quality Always.</div>
                  </div>
                </div>

                <div className="grand-menu-list">
                  {[
                    { id: 'home', label: 'Home', desc: 'Explore fresh organic collections', icon: Home },
                    { id: 'categories', label: 'Categories', desc: 'Shop by product categories', icon: LayoutGrid },
                    { id: 'shop', label: 'Shop', desc: 'Browse all 60+ organic products', icon: ShoppingBag },
                    ...(isLoggedIn
                      ? [
                          { id: 'orders', label: 'My Orders', desc: 'Track & manage your orders', icon: ShoppingCart },
                          { id: 'addresses', label: 'My Address', desc: 'Manage your delivery addresses', icon: MapPinned },
                        ]
                      : [
                          { id: 'account', label: 'Login / Sign In', desc: 'Sign in to view Orders & Addresses', icon: LogOut },
                        ]),
                    { id: 'about', label: 'About Us', desc: 'The Journey of Organic Bandi', icon: Info },
                    { id: 'support', label: 'Support', desc: 'Get help, raise a query & more', icon: LifeBuoy },
                  ].map((nav) => {
                    const Icon = nav.icon;
                    const targetTab = nav.target || nav.id;
                    const isActive = activeTab === targetTab;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        className={`grand-menu-item ${isActive ? 'active' : ''}`}
                        onClick={() => {
                          handleNavigate(targetTab);
                          setModal(null);
                        }}
                      >
                        <div className="grand-menu-icon">
                          <Icon size={18} />
                        </div>
                        <div className="grand-menu-text">
                          <div className="grand-menu-item-title">{nav.label}</div>
                          <div className="grand-menu-item-desc">{nav.desc}</div>
                        </div>
                        <ChevronRight size={17} color="#5c6356" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {modal === 'addresses' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      border: '1px solid #e5e0d0',
                      background: '#fcfaf2',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#4e2609' }}>{addr.label}</div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{addr.name} &bull; {addr.phone}</div>
                      <div style={{ fontSize: 12, color: '#66635c' }}>{addr.address}</div>
                    </div>
                    <button
                      className="order-action-btn"
                      onClick={() => {
                        setLocation(addr.address);
                        setModal(null);
                        showToast(`Switched to ${addr.label} address`);
                      }}
                    >
                      Use
                    </button>
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const newAddr = {
                      id: `addr-${Date.now()}`,
                      label: fd.get('label') || 'Other',
                      name: profile.name,
                      address: fd.get('address'),
                      phone: profile.phone,
                    };
                    setAddresses((prev) => [...prev, newAddr]);
                    showToast('Address added');
                    e.currentTarget.reset();
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}
                >
                  <input name="label" required placeholder="Label (e.g. Parents Home)" style={{ padding: 9, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 12.5 }} />
                  <input name="address" required placeholder="Full Address & Pincode" style={{ padding: 9, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 12.5 }} />
                  <button type="submit" className="add-cart-btn">Add New Address</button>
                </form>
              </div>
            )}

            {modal === 'wishlist' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {wishlistedProducts.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#66635c' }}>No favourite items saved yet.</p>
                ) : (
                  wishlistedProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setModal(null);
                        handleOpenProduct(p);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 8,
                        border: '1px solid #ece6d5',
                        borderRadius: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <img src={p.image} alt={p.name} style={{ width: 48, height: 48, objectFit: 'contain' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: '#66635c' }}>₹{p.price} &bull; {p.weight}</div>
                      </div>
                      <button
                        className="order-action-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(p);
                        }}
                      >
                        <ShoppingCart size={12} /> Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {modal === 'coupons' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {coupons.filter((c) => c.active !== false).map((c) => (
                  <div
                    key={c.code}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 12,
                      borderRadius: 12,
                      border: '1.5px dashed #3b7a1e',
                      background: '#f5faef',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#2a5c14' }}>{c.code}</div>
                      <div style={{ fontSize: 11.5, color: '#4f4a42' }}>{c.desc}</div>
                    </div>
                    <button
                      className="order-action-btn"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code);
                        showToast(`Coupon ${c.code} copied!`);
                      }}
                    >
                      <Tag size={12} /> Copy
                    </button>
                  </div>
                ))}
              </div>
            )}

            {modal === 'rewards' && (
              <div style={{ textAlign: 'center', padding: '10px 4px' }}>
                <Coins size={38} color="#d98218" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: 26, fontWeight: 800, color: '#4e2609' }}>250 Points</div>
                <p style={{ fontSize: 12.5, color: '#66635c', margin: '6px 0 14px' }}>
                  Worth ₹125 in Organic Bandi credits. Earn 10 points on every ₹100 spent!
                </p>
                <button
                  className="add-cart-btn"
                  onClick={() => {
                    setModal(null);
                    handleNavigate('shop');
                  }}
                >
                  Redeem on Next Order
                </button>
              </div>
            )}

            {modal === 'support' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, background: '#f5faef', borderRadius: 12 }}>
                  <Headphones size={22} color="#3b7a1e" />
                  <div>
                    <div style={{ fontWeight: 700 }}>Customer Care (8 AM – 9 PM)</div>
                    <div style={{ color: '#66635c', fontSize: 12 }}>+91 81799 93229 &bull; support@organicbandi.in</div>
                  </div>
                </div>
                <button className="add-cart-btn" onClick={() => { setModal(null); showToast('Support ticket created! Callback in 15 mins.'); }}>
                  Request Instant Callback
                </button>
              </div>
            )}

            {modal === 'terms' && (
              <div style={{ fontSize: 12.5, color: '#4f4a42', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#231f20' }}>
                  <FileText size={16} color="#3b7a1e" /> Organic Bandi Terms of Service
                </div>
                <p style={{ whiteSpace: 'pre-line' }}>{siteSettings.termsConditions}</p>
              </div>
            )}

            {modal === 'privacy' && (
              <div style={{ fontSize: 12.5, color: '#4f4a42', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#231f20' }}>
                  <ShieldCheck size={16} color="#3b7a1e" /> Your Privacy Matters
                </div>
                <p style={{ whiteSpace: 'pre-line' }}>{siteSettings.privacyPolicy}</p>
              </div>
            )}

            {modal === 'refund' && (
              <div style={{ fontSize: 12.5, color: '#4f4a42', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#231f20' }}>
                  <ShieldCheck size={16} color="#3b7a1e" /> Refund &amp; Return Policy
                </div>
                <p style={{ whiteSpace: 'pre-line' }}>{siteSettings.refundPolicy}</p>
              </div>
            )}

            {modal === 'logout' && (
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <LogOut size={32} color="#d62d26" style={{ margin: '0 auto 8px' }} />
                <p style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 14 }}>
                  Are you sure you want to logout from {profile.name}&apos;s account?
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    onClick={() => setModal(null)}
                    style={{ padding: 10, borderRadius: 999, border: '1px solid #dfd9c8', fontWeight: 700, fontSize: 13 }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setIsLoggedIn(false);
                      setCustomerToken('');
                      try {
                        localStorage.removeItem('organic_bandi_logged_in');
                      } catch { /* ignore */ }
                      setModal(null);
                      handleNavigate('account');
                      showToast('Logged out successfully');
                    }}
                    style={{ padding: 10, borderRadius: 999, background: '#d62d26', color: '#fff', fontWeight: 700, fontSize: 13 }}
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}

            {modal === 'orderDetail' && activeOrderModal && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>Status: {activeOrderModal.status}</span>
                  <span>{activeOrderModal.total}</span>
                </div>
                <div style={{ fontSize: 12, color: '#66635c' }}>Placed on {activeOrderModal.date}</div>
                <div style={{ padding: 10, borderRadius: 10, background: '#f5faef', fontSize: 12 }}>
                  Delivery Address: {location}
                </div>
                <button
                  className="add-cart-btn"
                  onClick={() => {
                    setModal(null);
                    handleAddToCart(PRODUCTS[0], 1);
                  }}
                >
                  Reorder Items
                </button>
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
                <input required placeholder="Event Type (Wedding, Birthday, Corporate)" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input required type="number" placeholder="Approx. Guest Count" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input required type="tel" placeholder="Contact Phone Number" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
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
                  const nextProfile = {
                    ...profile,
                    name: String(form.get('name') || profile.name).trim(),
                    email: String(form.get('email') || profile.email).trim(),
                    phone: String(form.get('phone') || '').trim(),
                  };
                  setProfile(nextProfile);
                  try {
                    localStorage.setItem('organic_bandi_profile', JSON.stringify(nextProfile));
                  } catch { /* ignore */ }
                  registerOrUpdateCustomer(nextProfile);
                  if (getCustomerToken()) {
                    apiUpdateCustomerMe({
                      fullName: nextProfile.name,
                      phone: nextProfile.phone,
                    }).catch(() => {});
                  }
                  setModal(null);
                  showToast('Profile updated');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <input name="name" defaultValue={profile.name} placeholder="Full Name" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input name="email" defaultValue={profile.email} placeholder="Email" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input name="phone" defaultValue={profile.phone} placeholder="Enter Mobile Number" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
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
