import { useState, useEffect } from 'react';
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
  OrdersAdmin,
} from './AdminSections';
import {
  uploadImageToS3,
  createShiprocketShipment,
  apiShiprocketAction,
  apiFetchHealth,
  apiFetchApsdmStatus,
  getAdminToken,
  setAdminToken,
  apiAdminLogin,
  apiAdminChangePasscode,
  apiAdminUpdateOrderStatus,
  apiAdminDeleteOrder,
  apiAdminSaveProduct,
  apiAdminDeleteProduct,
  apiAdminSaveCategory,
  apiAdminDeleteCategory,
} from '../utils/integrations';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, dynamicBadge: true },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments & Transactions', icon: CreditCard },
  { id: 'offers', label: 'Offers & Coupons', icon: BadgePercent },
  { id: 'catering', label: 'Catering Management', icon: UtensilsCrossed },
  { id: 'support', label: 'Customer Support', icon: Headphones },
  { id: 'reviews', label: 'Ratings & Reviews', icon: Star },
  { id: 'staff', label: 'Staff Management', icon: UserCog },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

const INITIAL_SECTION_DATA = {
  orders: [],
  customers: [],
  payments: [],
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
  realtimeStatus = 'polling',
  products = PRODUCTS,
  onUpdateProducts,
  categories = ALL_CATEGORIES,
  onUpdateCategories,
  orders = [],
  onUpdateOrders,
  customers = [],
  onUpdateCustomers,
  payments = [],
  reviews,
  tickets,
  onResolveTicket,
  coupons: propCoupons,
  onUpdateCoupons,
  cateringMenu,
  onUpdateCateringMenu,
  cateringBookings,
  siteSettings,
  onUpdateSettings,
  onExitAdmin,
  onRefreshLive,
  onShowToast,
}) {
  const [adminTokenState, setAdminTokenState] = useState(() => getAdminToken());
  const [adminPassInput, setAdminPassInput] = useState('');
  const [adminAuthErr, setAdminAuthErr] = useState('');
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passBusy, setPassBusy] = useState(false);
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
  const [formWeight, setFormWeight] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCategory, setFormCategory] = useState('groceries');
  const [formImage, setFormImage] = useState('');
  // Extended Category fields
  const [formCatDesc, setFormCatDesc] = useState('');
  const [formCatIcon, setFormCatIcon] = useState('leaf');
  const [formCatParent, setFormCatParent] = useState('');
  const [formCatOrder, setFormCatOrder] = useState('0');
  const [formCatSlug, setFormCatSlug] = useState('');
  // Extended Product fields
  const [formSku, setFormSku] = useState('');
  const [formSubcategory, setFormSubcategory] = useState('');
  const [formBrand, setFormBrand] = useState('Organic Bandi');
  const [formDesc, setFormDesc] = useState('');
  const [formMrp, setFormMrp] = useState('');
  const [formStock, setFormStock] = useState('50');
  const [formUnit, setFormUnit] = useState('kg');
  const [formImages, setFormImages] = useState([]);
  const [formVariants, setFormVariants] = useState([]);
  const [formCert, setFormCert] = useState('NPOP / FSSAI Certified Organic');
  const [formManufacturer, setFormManufacturer] = useState('Organic Bandi Farms, Hyderabad');

  // Shiprocket & Integrations modal state
  const [srModalOrder, setSrModalOrder] = useState(null);
  const [srBusy, setSrBusy] = useState(false);
  const [srLog, setSrLog] = useState('');
  const [healthStatus, setHealthStatus] = useState(null);
  const [apsdmStatus, setApsdmStatus] = useState(null);

  useEffect(() => {
    apiFetchHealth().then(setHealthStatus).catch(() => {});
    apiFetchApsdmStatus().then(setApsdmStatus).catch(() => {});
  }, []);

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

  // Offers & Coupons dedicated state (synced with App/S3 when props provided)
  const [localCoupons, setLocalCoupons] = useState(() =>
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
  const coupons = propCoupons || localCoupons;
  const setCoupons = (updater) => {
    const next = typeof updater === 'function' ? updater(coupons) : updater;
    if (onUpdateCoupons) onUpdateCoupons(next);
    else setLocalCoupons(next);
  };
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
    setFormWeight('');
    setFormPrice('');
    setFormCategory(categories[0]?.id || 'groceries');
    setFormImage('/images/prod-brown-rice.jpg');
    setFormCatDesc('');
    setFormCatIcon('leaf');
    setFormCatParent('');
    setFormCatOrder('0');
    setFormCatSlug('');
    setFormSku('');
    setFormSubcategory('');
    setFormBrand('Organic Bandi');
    setFormDesc('');
    setFormMrp('');
    setFormStock('50');
    setFormUnit('kg');
    setFormImages([]);
    setFormVariants([]);
    setFormCert('NPOP / FSSAI Certified Organic');
    setFormManufacturer('Organic Bandi Farms, Hyderabad');
    setCrudModalOpen(true);
  };

  const handleMultiImageFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    for (const file of files) {
      await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = async () => {
          if (typeof reader.result === 'string') {
            const uploadedUrl = await uploadImageToS3(reader.result, file.name, 'products');
            setFormImages((prev) => [...prev, uploadedUrl]);
            setFormImage((prev) => prev || uploadedUrl);
          }
          resolve();
        };
        reader.readAsDataURL(file);
      });
    }
    onShowToast(`${files.length} image(s) uploaded to AWS S3!`);
    e.target.value = '';
  };

  const addPresetVariant = (label) => {
    const key = label.toLowerCase().replace(/\s+/g, '');
    if (formVariants.some((v) => v.key === key)) return;
    const basePrice = Number(formPrice) || 100;
    const mult =
      key === '50g' ? 0.1 : key === '100g' ? 0.18 : key === '250g' ? 0.32 : key === '500g' ? 0.55 : key === '2kg' ? 1.9 : key === '5kg' ? 4.5 : 1;
    const vPrice = Math.max(10, Math.round(basePrice * mult));
    const vMrp = Math.round(vPrice * 1.15);
    setFormVariants((prev) => [
      ...prev,
      {
        key,
        label,
        price: vPrice,
        mrp: vMrp,
        sku: `${formSku || 'OB'}-${key.toUpperCase()}`,
        stock: Number(formStock) || 50,
      },
    ]);
  };

  const handleImageFile = async (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const uploadedUrl = await uploadImageToS3(reader.result, file.name, section);
        setter(uploadedUrl);
        if (uploadedUrl.startsWith('http')) {
          onShowToast('Image uploaded to AWS S3!');
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (section === 'products' && onUpdateProducts) {
      const parsedPrice = Number(formPrice) || 0;
      const parsedMrp = Number(formMrp) || (parsedPrice > 0 ? Math.round(parsedPrice * 1.15) : 0);
      const parsedWeight = formWeight.trim();
      const parsedStock = formStock !== '' ? Number(formStock) : 50;
      const imgs = formImages.length ? formImages : [formImage || '/images/prod-brown-rice.jpg'];
      const discountLabel = parsedMrp > parsedPrice ? `${Math.round(((parsedMrp - parsedPrice) / parsedMrp) * 100)}% OFF` : '';
      if (editingId) {
        const nextProd = products.find((p) => p.id === editingId);
        const updatedObj = {
          ...(nextProd || {}),
          id: editingId,
          name: formTitle.trim(),
          sku: formSku.trim() || nextProd?.sku || editingId.toUpperCase(),
          price: parsedPrice,
          mrp: parsedMrp,
          discount: discountLabel,
          weight: parsedWeight,
          category: formCategory,
          subcategory: formSubcategory.trim(),
          brand: formBrand.trim() || 'Organic Bandi',
          description: formDesc.trim(),
          stock: parsedStock,
          unit: formUnit.trim() || 'kg',
          variants: formVariants,
          organicCertification: formCert.trim(),
          manufacturerDetails: formManufacturer.trim(),
          image: imgs[0],
          images: imgs,
          gallery: imgs,
        };
        onUpdateProducts(products.map((p) => (p.id === editingId ? updatedObj : p)));
        apiAdminSaveProduct(updatedObj, true).catch(() => {});
        onShowToast('Product updated & synced to storefront!');
      } else {
        const pid = `prod-${Date.now()}`;
        const newProd = {
          id: pid,
          name: formTitle.trim(),
          sku: formSku.trim() || pid.toUpperCase(),
          weight: parsedWeight,
          price: parsedPrice,
          mrp: parsedMrp,
          discount: discountLabel || '15% OFF',
          category: formCategory.toLowerCase(),
          subcategory: formSubcategory.trim(),
          brand: formBrand.trim() || 'Organic Bandi',
          description: formDesc.trim(),
          stock: parsedStock,
          unit: formUnit.trim() || 'kg',
          variants: formVariants,
          organicCertification: formCert.trim(),
          manufacturerDetails: formManufacturer.trim(),
          subFilter: 'All',
          popularRank: 0,
          featured: true,
          addedByAdmin: true,
          active: true,
          image: imgs[0],
          images: imgs,
          gallery: imgs,
        };
        onUpdateProducts([newProd, ...products]);
        apiAdminSaveProduct(newProd, false).catch(() => {});
        onShowToast('New product uploaded & live on website!');
      }
      setCrudModalOpen(false);
      setEditingId(null);
      return;
    }

    if (section === 'categories' && onUpdateCategories) {
      const slugVal = (formCatSlug || formTitle).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      if (editingId) {
        const existingCat = categories.find((c) => c.id === editingId);
        const updatedCat = {
          ...(existingCat || {}),
          id: editingId,
          title: formTitle.trim(),
          subtitle: formSubtitle.trim() || existingCat?.subtitle || '',
          description: formCatDesc.trim(),
          icon: formCatIcon || 'leaf',
          parentId: formCatParent,
          displayOrder: Number(formCatOrder || 0),
          slug: slugVal,
          image: formImage || existingCat?.image || '/images/cat-groceries.jpg',
          active: existingCat?.active !== false,
        };
        onUpdateCategories(categories.map((c) => (c.id === editingId ? updatedCat : c)));
        apiAdminSaveCategory(updatedCat).catch(() => {});
        onShowToast('Category updated & synced to storefront!');
      } else {
        const newCat = {
          id: slugVal || `cat-${Date.now()}`,
          title: formTitle.trim(),
          subtitle: formSubtitle.trim() || '0 Active Products',
          description: formCatDesc.trim(),
          icon: formCatIcon || 'leaf',
          parentId: formCatParent,
          displayOrder: Number(formCatOrder || 0),
          slug: slugVal,
          image: formImage || '/images/cat-groceries.jpg',
          active: true,
        };
        onUpdateCategories([newCat, ...categories]);
        apiAdminSaveCategory(newCat).catch(() => {});
        onShowToast('New category added & live on website!');
      }
      setCrudModalOpen(false);
      setEditingId(null);
      return;
    }

    if (section === 'customers' && onUpdateCustomers) {
      if (editingId) {
        onUpdateCustomers(
          customers.map((c) =>
            c.id === editingId ? { ...c, title: formTitle.trim(), phone: formSubtitle.trim() || c.phone } : c
          )
        );
        onShowToast('Customer updated!');
      } else {
        onUpdateCustomers([
          {
            id: `cust-${Date.now()}`,
            title: formTitle.trim(),
            phone: formSubtitle.trim() || '+91 98765 43210',
            email: 'customer@organicbandi.in',
            orders: 0,
            spent: '₹0',
            type: 'New',
            active: true,
            image: formImage || '/images/avatar-priya.jpg',
          },
          ...customers,
        ]);
        onShowToast('Customer added!');
      }
      setCrudModalOpen(false);
      setEditingId(null);
      return;
    }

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
    setFormSubtitle(item.subtitle || '');
    if (section === 'products') {
      const prod = products.find((p) => p.id === item.id);
      setFormWeight(prod?.weight ?? '');
      setFormPrice(prod?.price !== undefined ? String(prod.price) : '');
      setFormMrp(prod?.mrp !== undefined ? String(prod.mrp) : '');
      setFormSku(prod?.sku || '');
      setFormSubcategory(prod?.subcategory || '');
      setFormBrand(prod?.brand || 'Organic Bandi');
      setFormDesc(prod?.description || '');
      setFormStock(prod?.stock !== undefined ? String(prod.stock) : '50');
      setFormUnit(prod?.unit || 'kg');
      setFormImages(Array.isArray(prod?.images) && prod.images.length ? prod.images : [prod?.image || item.image]);
      setFormVariants(Array.isArray(prod?.variants) ? prod.variants : []);
      setFormCert(prod?.organicCertification || 'NPOP / FSSAI Certified Organic');
      setFormManufacturer(prod?.manufacturerDetails || 'Organic Bandi Farms, Hyderabad');
    } else if (section === 'categories') {
      const cat = categories.find((c) => c.id === item.id);
      setFormCatDesc(cat?.description || '');
      setFormCatIcon(cat?.icon || 'leaf');
      setFormCatParent(cat?.parentId || '');
      setFormCatOrder(String(cat?.displayOrder ?? 0));
      setFormCatSlug(cat?.slug || cat?.id || '');
    }
    setFormCategory((item.category || categories[0]?.id || 'groceries').toLowerCase());
    setFormImage(item.image || '/images/prod-brown-rice.jpg');
    setCrudModalOpen(true);
  };

  const handleDeleteItem = (id) => {
    if (section === 'products' && onUpdateProducts) {
      onUpdateProducts(products.filter((p) => p.id !== id));
      apiAdminDeleteProduct(id).catch(() => {});
      onShowToast('Product deleted from website!');
      return;
    }
    if (section === 'categories' && onUpdateCategories) {
      onUpdateCategories(categories.filter((c) => c.id !== id));
      apiAdminDeleteCategory(id).catch(() => {});
      onShowToast('Category deleted from website!');
      return;
    }
    if (section === 'customers' && onUpdateCustomers) {
      onUpdateCustomers(customers.filter((c) => c.id !== id));
      onShowToast('Customer removed');
      return;
    }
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

  const liveRevenueNum = orders.reduce(
    (s, o) => s + (typeof o.amount === 'number' ? o.amount : Number(String(o.total || '0').replace(/[^0-9.]/g, '')) || 0),
    0
  );
  const dynRevenue = liveRevenueNum.toLocaleString('en-IN');
  const dynOrders = orders.length.toLocaleString('en-IN');
  const dynCustomers = customers.length.toLocaleString('en-IN');
  const dynPending = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
  const dynSales = liveRevenueNum.toLocaleString('en-IN');
  const dynProfit = Math.round(liveRevenueNum * 0.85).toLocaleString('en-IN');
  const dynPeak = liveRevenueNum.toLocaleString('en-IN');

  const liveCatItems = categories.map((c) => ({
    id: c.id,
    title: String(c.title || '').replace(/\n/g, ' '),
    subtitle: `${products.filter((p) => (p.category || '').toLowerCase() === c.id.toLowerCase()).length} Products`,
    image: c.image,
    active: c.active !== false,
  }));

  const liveProdItems = products.map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.weight || '500 g'} • ₹${p.price} • Stock: ${p.stock ?? 50}`,
    category: p.category || 'Groceries',
    stock: p.stock ?? 50,
    image: p.image,
    active: p.active !== false,
  }));

  const pts = orders.length > 0 ? SALES_POINTS[timeframe] || SALES_POINTS.Week : [0, 0, 0, 0, 0, 0, 0];
  const chartCoords = pts.map((v, i) => [40 + i * 70, 145 - (v / 35) * 125]);
  const linePath = chartCoords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const areaPath = `${linePath} L${chartCoords[chartCoords.length - 1][0]},150 L${chartCoords[0][0]},150 Z`;

  const activeNavMeta = ADMIN_NAV.find((n) => n.id === section);
  const currentItems = sectionItems[section] || [];

  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    setAdminAuthErr('');
    try {
      const res = await apiAdminLogin(adminPassInput);
      if (res.ok && res.token) {
        setAdminToken(res.token);
        setAdminTokenState(res.token);
        onRefreshLive?.();
        onShowToast('Admin authorized!');
        return;
      }
      if (res.status === 401) {
        setAdminAuthErr(res.error || 'Invalid admin passcode');
        return;
      }
    } catch { /* fallback if backend offline */ }
    let localOverride = '';
    try {
      localOverride = localStorage.getItem('organic_bandi_admin_passcode_override') || '';
    } catch { /* ignore */ }
    const expectedOffline = localOverride || 'organicbandi@2026';
    if (adminPassInput === expectedOffline) {
      const fallbackToken = 'local-admin-session';
      setAdminToken(fallbackToken);
      setAdminTokenState(fallbackToken);
      onShowToast('Admin unlocked!');
    } else {
      setAdminAuthErr('Invalid admin passcode');
    }
  };

  const handleChangePasscodeSubmit = async (e) => {
    e.preventDefault();
    setPassMsg('');
    if (newPass.trim().length < 4) {
      setPassMsg('New passcode must be at least 4 characters');
      return;
    }
    if (newPass.trim() !== confirmPass.trim()) {
      setPassMsg('New passcode and confirm passcode do not match');
      return;
    }
    setPassBusy(true);
    const res = await apiAdminChangePasscode(curPass, newPass.trim());
    setPassBusy(false);
    if (!res.ok) {
      setPassMsg(res.error || 'Could not update passcode');
      return;
    }
    if (res.token) {
      setAdminToken(res.token);
      setAdminTokenState(res.token);
    }
    try {
      localStorage.setItem('organic_bandi_admin_passcode_override', newPass.trim());
    } catch { /* ignore */ }
    setCurPass('');
    setNewPass('');
    setConfirmPass('');
    setPassModalOpen(false);
    onShowToast('Admin secret passcode updated! Next login will use the new passcode.');
  };

  if (!adminTokenState) {
    return (
      <div className="adm-shell" style={{ alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="adm-modal-card" style={{ maxWidth: 400, padding: 24, textAlign: 'center' }}>
          <img
            src={siteSettings.logo || '/images/logo-clean.png'}
            onError={(e) => { e.currentTarget.src = '/images/logo.png'; }}
            alt="Organic Bandi"
            style={{ height: 64, margin: '0 auto 10px' }}
          />
          <h2 style={{ fontSize: 19, fontWeight: 800, color: '#1e3312', marginBottom: 4 }}>
            Admin Authorization
          </h2>
          <p style={{ fontSize: 12.5, color: '#5c6356', marginBottom: 14 }}>
            Enter your Admin Passcode to access live orders, customers &amp; store controls.
          </p>
          {adminAuthErr && (
            <div style={{ background: '#fdeeee', color: '#b91c1c', padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 600, marginBottom: 10 }}>
              {adminAuthErr}
            </div>
          )}
          <form onSubmit={handleAdminUnlock} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              required
              type="password"
              value={adminPassInput}
              onChange={(e) => setAdminPassInput(e.target.value)}
              placeholder="Enter Admin Passcode"
              className="addr-input"
            />
            <button type="submit" className="adms-green-btn" style={{ justifyContent: 'center', padding: 11 }}>
              <ShieldCheck size={16} /> Sign In to Admin Panel
            </button>
            <button type="button" className="adm-cancel-btn" onClick={onExitAdmin}>
              &larr; Back to Storefront
            </button>
          </form>
        </div>
      </div>
    );
  }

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
                {item.dynamicBadge && <span className="adm-nav-badge">{orders.length}</span>}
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
            <span
              className="adms-stock-pill ok"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: realtimeStatus === 'connected' ? '#e2f3d8' : '#fef3c7',
                color: realtimeStatus === 'connected' ? '#255810' : '#92400e',
              }}
              title="Real-time backend connection status"
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: realtimeStatus === 'connected' ? '#2f7d12' : '#d97706',
                }}
              />
              {realtimeStatus === 'connected' ? 'Live Sync' : realtimeStatus === 'reconnecting' ? 'Reconnecting...' : 'Auto Sync'}
            </span>
            <button
              type="button"
              className="adm-store-btn"
              onClick={() => {
                setPassMsg('');
                setPassModalOpen(true);
              }}
              title="Change Admin Secret Passcode"
            >
              <ShieldCheck size={14} /> Change Passcode
            </button>
            <button
              type="button"
              className="adm-store-btn"
              onClick={() => {
                setAdminToken('');
                setAdminTokenState('');
                setAdminPassInput('');
                onShowToast('Admin Panel locked');
              }}
              title="Lock Admin Panel"
            >
              Lock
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
                  <div className="adm-kpi-val">{products.length}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> Live</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><AlertTriangle size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Low Stock</div>
                  <div className="adm-kpi-val">0</div>
                  <div className="adm-kpi-trend up">All Stocked</div>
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
                    {orders.length === 0 ? (
                      <div style={{ fontSize: 12, color: '#6b7265', padding: '12px 0' }}>
                        No orders placed yet (0).
                      </div>
                    ) : (
                      orders.slice(0, 5).map((o) => (
                        <div key={o.id} className="adm-rec-row">
                          <strong>#{o.id}</strong>
                          <span className="adm-st-pill adm-st-delivered">{o.status}</span>
                          <strong>{o.total || `₹${o.amount || 0}`}</strong>
                        </div>
                      ))
                    )}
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
                      <div className="adm-ba-val">₹0</div>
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
                  onClick={() => handleNavClick('orders')}
                >
                  Grow Together &rarr;
                </button>
              </div>
            </>
          )}

          {/* Categories (image 34 & 35) */}
          {section === 'categories' && (
            <CategoriesAdmin
              items={liveCatItems}
              totalProducts={products.length}
              onOpenModal={openUploadModal}
              onToggleActive={(id) => {
                const target = categories.find((c) => c.id === id);
                const updated = categories.map((c) => (c.id === id ? { ...c, active: c.active === false ? true : false } : c));
                onUpdateCategories?.(updated);
                if (target) {
                  apiAdminSaveCategory({ ...target, active: target.active === false }).catch(() => {});
                }
                onShowToast(`Category ${target?.active === false ? 'activated' : 'deactivated'}!`);
              }}
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
            />
          )}

          {/* Products (image 36 & 37) */}
          {section === 'products' && (
            <ProductsAdmin
              items={liveProdItems}
              categories={categories}
              onOpenModal={openUploadModal}
              onToggleActive={(id) => {
                const target = products.find((x) => x.id === id);
                const updated = products.map((x) => (x.id === id ? { ...x, active: x.active === false ? true : false } : x));
                onUpdateProducts?.(updated);
                if (target) {
                  apiAdminSaveProduct({ ...target, active: target.active === false }, true).catch(() => {});
                }
                onShowToast(`Product ${target?.active === false ? 'activated' : 'deactivated'}!`);
              }}
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
              onDuplicate={(item) => {
                const orig = products.find((p) => p.id === item.id);
                if (orig && onUpdateProducts) {
                  const dup = { ...orig, id: `dup-${Date.now()}`, name: `${orig.name} (Copy)` };
                  onUpdateProducts([dup, ...products]);
                  apiAdminSaveProduct(dup, false).catch(() => {});
                  onShowToast('Product duplicated & live on website!');
                }
              }}
            />
          )}

          {/* Orders Management */}
          {section === 'orders' && (
            <OrdersAdmin
              orders={orders}
              onUpdateOrderStatus={(id, nextStatus) => {
                const prevOrder = orders.find((o) => o.id === id);
                const shouldRestore = (nextStatus === 'Cancelled' || nextStatus === 'Returned') && prevOrder && !prevOrder.stockRestored;
                onUpdateOrders?.(
                  orders.map((o) =>
                    o.id === id ? { ...o, status: nextStatus, ...(shouldRestore ? { stockRestored: true } : {}) } : o
                  )
                );
                if (shouldRestore && onUpdateProducts && Array.isArray(prevOrder.items)) {
                  onUpdateProducts(
                    products.map((prod) => {
                      const retQty = prevOrder.items
                        .filter((it) => it.id === prod.id)
                        .reduce((s, it) => s + Number(it.qty || 1), 0);
                      if (!retQty) return prod;
                      return { ...prod, stock: Number(prod.stock ?? 0) + retQty };
                    })
                  );
                }
                apiAdminUpdateOrderStatus(id, nextStatus).catch(() => {});
                onShowToast(`Order #${id} updated to ${nextStatus}!`);
              }}
              onDeleteOrder={(id) => {
                onUpdateOrders?.(orders.filter((o) => o.id !== id));
                apiAdminDeleteOrder(id).catch(() => {});
                onShowToast(`Order #${id} deleted`);
              }}
              onShipOrder={(o) => {
                setSrLog('');
                setSrModalOrder(o);
              }}
            />
          )}

          {/* Customers (image 38 & 39) */}
          {section === 'customers' && (
            <CustomersAdmin
              items={customers}
              onOpenModal={openUploadModal}
              onToggleActive={(id) =>
                onUpdateCustomers?.(
                  customers.map((x) => (x.id === id ? { ...x, active: !x.active } : x))
                )
              }
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
            />
          )}

          {/* Payments & Transactions (image 40 & 41) */}
          {section === 'payments' && (
            <PaymentsAdmin items={payments} onExportCsv={handleDownloadExcel} />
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

          {/* Remaining CRUD Sections */}
          {!['dashboard', 'categories', 'products', 'orders', 'customers', 'payments', 'catering', 'staff', 'support', 'reviews', 'settings', 'offers'].includes(section) && (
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
          <div className="adm-modal-card" style={{ maxHeight: '90vh', overflowY: 'auto', maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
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
                  <span>{editingId ? 'Change Primary Image' : 'Upload Image to S3'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handleImageFile(e, setFormImage)}
                  />
                </label>
                {section === 'products' && (
                  <label className="adm-upload-btn" style={{ marginLeft: 8 }}>
                    <Upload size={14} />
                    <span>+ Multiple Images</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleMultiImageFiles}
                    />
                  </label>
                )}
              </div>

              {section === 'products' && formImages.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  {formImages.map((imgUrl, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <img src={imgUrl} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, border: '1px solid #d5dec8' }} />
                      <button
                        type="button"
                        onClick={() => setFormImages((prev) => prev.filter((_, i) => i !== idx))}
                        style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: '50%', background: '#c62828', color: '#fff', border: 'none', fontSize: 10, cursor: 'pointer' }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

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

              {section === 'categories' && (
                <>
                  <label className="adm-modal-lbl">
                    <span>Category Description</span>
                    <input
                      value={formCatDesc}
                      onChange={(e) => setFormCatDesc(e.target.value)}
                      placeholder="Short category description..."
                      className="addr-input"
                    />
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="adm-modal-lbl">
                      <span>SEO Slug</span>
                      <input
                        value={formCatSlug}
                        onChange={(e) => setFormCatSlug(e.target.value)}
                        placeholder="e.g. organic-vegetables"
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Display Order</span>
                      <input
                        type="number"
                        value={formCatOrder}
                        onChange={(e) => setFormCatOrder(e.target.value)}
                        className="addr-input"
                      />
                    </label>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="adm-modal-lbl">
                      <span>Icon</span>
                      <select value={formCatIcon} onChange={(e) => setFormCatIcon(e.target.value)} className="addr-input">
                        {['leaf', 'wheat', 'cookie', 'utensils', 'milk', 'jar', 'mortar', 'grains', 'droplet', 'cup'].map((ic) => (
                          <option key={ic} value={ic}>{ic}</option>
                        ))}
                      </select>
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Parent Category (optional)</span>
                      <select value={formCatParent} onChange={(e) => setFormCatParent(e.target.value)} className="addr-input">
                        <option value="">None (Top-Level)</option>
                        {categories.filter((c) => c.id !== editingId).map((c) => (
                          <option key={c.id} value={c.id}>{String(c.title || c.id).replace(/\n/g, ' ')}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </>
              )}

              {section === 'products' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="adm-modal-lbl">
                      <span>Category</span>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                        className="addr-input"
                      >
                        {(categories.length ? categories : ALL_CATEGORIES).map((c) => (
                          <option key={c.id} value={c.id}>
                            {String(c.title || c.id).replace(/\n/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Subcategory</span>
                      <input
                        value={formSubcategory}
                        onChange={(e) => setFormSubcategory(e.target.value)}
                        placeholder="e.g. Millets, Pulses"
                        className="addr-input"
                      />
                    </label>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="adm-modal-lbl">
                      <span>Product SKU</span>
                      <input
                        value={formSku}
                        onChange={(e) => setFormSku(e.target.value)}
                        placeholder="e.g. OB-DAL-01"
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Brand</span>
                      <input
                        value={formBrand}
                        onChange={(e) => setFormBrand(e.target.value)}
                        placeholder="Organic Bandi"
                        className="addr-input"
                      />
                    </label>
                  </div>
                  <label className="adm-modal-lbl">
                    <span>Description</span>
                    <input
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="Product description..."
                      className="addr-input"
                    />
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                    <label className="adm-modal-lbl">
                      <span>Selling Price (₹)</span>
                      <input
                        required
                        type="number"
                        min="1"
                        value={formPrice}
                        onChange={(e) => setFormPrice(e.target.value)}
                        placeholder="180"
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Regular MRP (₹)</span>
                      <input
                        type="number"
                        min="1"
                        value={formMrp}
                        onChange={(e) => setFormMrp(e.target.value)}
                        placeholder="220"
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Stock Qty</span>
                      <input
                        type="number"
                        min="0"
                        value={formStock}
                        onChange={(e) => setFormStock(e.target.value)}
                        placeholder="50"
                        className="addr-input"
                      />
                    </label>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="adm-modal-lbl">
                      <span>Weight / Pack</span>
                      <input
                        required
                        value={formWeight}
                        onChange={(e) => setFormWeight(e.target.value)}
                        placeholder="e.g. 500 g, 1 kg"
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Unit</span>
                      <input
                        value={formUnit}
                        onChange={(e) => setFormUnit(e.target.value)}
                        placeholder="kg / g / L / pcs"
                        className="addr-input"
                      />
                    </label>
                  </div>

                  {/* Variants Builder */}
                  <div style={{ background: '#f7f9f4', padding: 10, borderRadius: 8, border: '1px solid #dfe6d5' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#2f6915', marginBottom: 6 }}>
                      Product Variants (Quick Add: 50g, 100g, 250g, 500g, 1kg, 2kg, 5kg)
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
                      {['50g', '100g', '250g', '500g', '1kg', '2kg', '5kg'].map((lbl) => (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() => addPresetVariant(lbl)}
                          style={{ padding: '3px 8px', fontSize: 11, borderRadius: 6, border: '1px solid #4d8a22', background: '#fff', color: '#2f6915', cursor: 'pointer', fontWeight: 600 }}
                        >
                          + {lbl}
                        </button>
                      ))}
                    </div>
                    {formVariants.map((v, idx) => (
                      <div key={v.key || idx} style={{ display: 'grid', gridTemplateColumns: '70px 1fr 1fr 70px 26px', gap: 6, marginBottom: 4, alignItems: 'center' }}>
                        <input
                          value={v.label}
                          onChange={(e) =>
                            setFormVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                          }
                          className="addr-input"
                          style={{ padding: '4px 6px', fontSize: 11 }}
                        />
                        <input
                          type="number"
                          value={v.price}
                          placeholder="Price"
                          onChange={(e) =>
                            setFormVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) } : x)))
                          }
                          className="addr-input"
                          style={{ padding: '4px 6px', fontSize: 11 }}
                        />
                        <input
                          value={v.sku}
                          placeholder="SKU"
                          onChange={(e) =>
                            setFormVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, sku: e.target.value } : x)))
                          }
                          className="addr-input"
                          style={{ padding: '4px 6px', fontSize: 11 }}
                        />
                        <input
                          type="number"
                          value={v.stock}
                          placeholder="Stock"
                          onChange={(e) =>
                            setFormVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, stock: Number(e.target.value) } : x)))
                          }
                          className="addr-input"
                          style={{ padding: '4px 6px', fontSize: 11 }}
                        />
                        <button
                          type="button"
                          onClick={() => setFormVariants((prev) => prev.filter((_, i) => i !== idx))}
                          style={{ border: 'none', background: '#fde8e8', color: '#c62828', borderRadius: 4, cursor: 'pointer', height: 24 }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="adm-modal-lbl">
                      <span>Organic Certification</span>
                      <input
                        value={formCert}
                        onChange={(e) => setFormCert(e.target.value)}
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>Manufacturer Details</span>
                      <input
                        value={formManufacturer}
                        onChange={(e) => setFormManufacturer(e.target.value)}
                        className="addr-input"
                      />
                    </label>
                  </div>
                </>
              )}

              {section !== 'products' && (
                <label className="adm-modal-lbl">
                  <span>Details / Subtitle</span>
                  <input
                    value={formSubtitle}
                    onChange={(e) => setFormSubtitle(e.target.value)}
                    placeholder="Enter details..."
                    className="addr-input"
                  />
                </label>
              )}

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

      {/* Change Admin Secret Passcode Modal */}
      {passModalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setPassModalOpen(false)}>
          <div className="adm-modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>Change Admin Secret Passcode</h2>
              <button type="button" className="adm-modal-close" onClick={() => setPassModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form className="adm-modal-form" onSubmit={handleChangePasscodeSubmit}>
              {passMsg && (
                <div style={{ background: '#fdeeee', color: '#b91c1c', padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 600 }}>
                  {passMsg}
                </div>
              )}
              <label className="adm-modal-lbl">
                <span>Current Passcode</span>
                <input
                  required
                  type="password"
                  value={curPass}
                  onChange={(e) => setCurPass(e.target.value)}
                  placeholder="Enter current passcode"
                  className="addr-input"
                />
              </label>
              <label className="adm-modal-lbl">
                <span>New Secret Passcode</span>
                <input
                  required
                  type="password"
                  minLength={4}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Min 4 characters"
                  className="addr-input"
                />
              </label>
              <label className="adm-modal-lbl">
                <span>Confirm New Passcode</span>
                <input
                  required
                  type="password"
                  minLength={4}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Re-enter new passcode"
                  className="addr-input"
                />
              </label>
              <div className="adm-modal-actions">
                <button type="button" className="adm-cancel-btn" onClick={() => setPassModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={passBusy} className="adm-grow-btn">
                  <ShieldCheck size={14} /> {passBusy ? 'Saving...' : 'Update Passcode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shiprocket & Live Integrations Modal */}
      {srModalOrder && (
        <div className="adm-modal-backdrop" onClick={() => setSrModalOrder(null)}>
          <div className="adm-modal-card" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>Shiprocket Fulfillment — Order #{srModalOrder.id}</h2>
              <button type="button" className="adm-modal-close" onClick={() => setSrModalOrder(null)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ fontSize: 12.5, color: '#3b4a33', marginBottom: 12, lineHeight: 1.5 }}>
              <div><strong>Customer:</strong> {srModalOrder.customer} ({srModalOrder.phone})</div>
              <div><strong>Address:</strong> {srModalOrder.location}</div>
              <div><strong>Shipment ID:</strong> {srModalOrder.shiprocketId || 'Not created yet'}</div>
              {srModalOrder.awbCode && <div><strong>AWB:</strong> {srModalOrder.awbCode} ({srModalOrder.courierName || 'Courier'})</div>}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <button
                type="button"
                disabled={srBusy}
                className="adm-grow-btn"
                onClick={async () => {
                  setSrBusy(true);
                  const res = await createShiprocketShipment({
                    orderId: srModalOrder.id,
                    existingShipmentId: srModalOrder.shiprocketId,
                    customerName: srModalOrder.customer,
                    phone: srModalOrder.phone,
                    address: srModalOrder.location,
                    subTotal: srModalOrder.amount,
                    paymentMethod: srModalOrder.payment === 'COD' ? 'COD' : 'Prepaid',
                    items: Array.isArray(srModalOrder.items) ? srModalOrder.items : [],
                  });
                  setSrBusy(false);
                  if (res.ok) {
                    const updated = { ...srModalOrder, shiprocketId: res.shipmentId, status: 'Ready to Ship' };
                    setSrModalOrder(updated);
                    onUpdateOrders?.(orders.map((x) => (x.id === srModalOrder.id ? updated : x)));
                    setSrLog(res.duplicatePrevented ? `Duplicate prevented: Shipment ${res.shipmentId} already exists.` : `Created Shiprocket Shipment ID: ${res.shipmentId}`);
                  } else {
                    setSrLog(`Error: ${res.error}`);
                  }
                }}
              >
                1. Create Shipment
              </button>
              <button
                type="button"
                disabled={srBusy || !srModalOrder.shiprocketId}
                className="adm-edit-btn"
                onClick={async () => {
                  setSrBusy(true);
                  const res = await apiShiprocketAction('assign-awb', { shipmentId: srModalOrder.shiprocketId, orderId: srModalOrder.id });
                  setSrBusy(false);
                  if (res.ok) {
                    const awb = res.data?.response?.data?.awb_code || '';
                    const courier = res.data?.response?.data?.courier_name || '';
                    const updated = { ...srModalOrder, awbCode: awb, courierName: courier, status: 'Shipped' };
                    setSrModalOrder(updated);
                    onUpdateOrders?.(orders.map((x) => (x.id === srModalOrder.id ? updated : x)));
                    setSrLog(`AWB Assigned: ${awb} (${courier})`);
                  } else {
                    setSrLog(`AWB Error: ${res.error || JSON.stringify(res.data)}`);
                  }
                }}
              >
                2. Assign AWB
              </button>
              <button
                type="button"
                disabled={srBusy || !srModalOrder.shiprocketId}
                className="adm-edit-btn"
                onClick={async () => {
                  setSrBusy(true);
                  const res = await apiShiprocketAction('schedule-pickup', { shipmentId: srModalOrder.shiprocketId });
                  setSrBusy(false);
                  setSrLog(res.ok ? `Pickup Scheduled: ${JSON.stringify(res.data)}` : `Pickup Error: ${res.error}`);
                }}
              >
                3. Schedule Pickup
              </button>
              <button
                type="button"
                disabled={srBusy || !srModalOrder.shiprocketId}
                className="adm-edit-btn"
                onClick={async () => {
                  setSrBusy(true);
                  const res = await apiShiprocketAction('generate-label', { shipmentId: srModalOrder.shiprocketId });
                  setSrBusy(false);
                  setSrLog(res.ok ? `Label URL: ${res.data?.label_url || JSON.stringify(res.data)}` : `Label Error: ${res.error}`);
                }}
              >
                4. Label
              </button>
              <button
                type="button"
                disabled={srBusy || !srModalOrder.shiprocketId}
                className="adm-edit-btn"
                onClick={async () => {
                  setSrBusy(true);
                  const res = await apiShiprocketAction('track', { shipmentId: srModalOrder.shiprocketId, awbCode: srModalOrder.awbCode });
                  setSrBusy(false);
                  setSrLog(res.ok ? `Tracking: ${JSON.stringify(res.data?.tracking_data?.shipment_track?.[0] || res.data)}` : `Track Error: ${res.error}`);
                }}
              >
                5. Track
              </button>
            </div>
            {srLog && (
              <div style={{ background: '#f4f7f0', padding: 10, borderRadius: 8, fontSize: 12, color: '#1e3510', wordBreak: 'break-word', marginBottom: 10 }}>
                {srLog}
              </div>
            )}
            <div style={{ borderTop: '1px solid #e5ebd9', paddingTop: 10, fontSize: 11.5, color: '#5b6850' }}>
              <strong>Live Integrations Health:</strong>{' '}
              AWS S3: {healthStatus?.services?.awsS3?.connected ? 'Connected' : healthStatus?.services?.awsS3?.configured ? 'Configured' : 'Missing Keys'} &bull;{' '}
              Shiprocket: {healthStatus?.services?.shiprocket?.configured ? 'Configured' : 'Missing'} &bull;{' '}
              Razorpay: {healthStatus?.services?.razorpay?.configured ? 'Configured' : 'Missing'} &bull;{' '}
              APSDM: {apsdmStatus?.configured ? 'Connected' : 'Not Configured (Missing API URL, Credentials & Docs)'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
