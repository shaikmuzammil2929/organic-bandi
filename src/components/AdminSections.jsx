import { useState } from 'react';
import {
  LayoutGrid,
  List,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  Copy,
  Download,
  Star,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Users,
  ShoppingBag,
  Boxes,
  IndianRupee,
  UtensilsCrossed,
  Headphones,
  ShieldCheck,
  Upload,
  Globe,
  MessageSquare,
  Calendar,
  Filter,
  ListFilter,
  Crown,
  RefreshCw,
  UserPlus,
  Award,
  Heart,
  Building2,
  Cake,
  Gem,
  MapPin,
  Tag,
  Layers,
  ChefHat,
  Truck,
  UserCheck,
  Package,
  X,
  FileText,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ALL_CATEGORIES, BUSINESS_INFO } from '../data/mockData';

function exportRowsToCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function HeroBanner({ title, subtitle, img = '/images/hero-bg.png' }) {
  return (
    <div className="adms-hero">
      <div className="adms-hero-text">
        <h1>
          {title} <span aria-hidden="true">&#127807;</span>
        </h1>
        <p>{subtitle}</p>
      </div>
      <img src={img} alt={title} className="adms-hero-img" />
    </div>
  );
}

function KpiRow({ items }) {
  return (
    <div className="adms-kpi4">
      {items.map((k, idx) => {
        const Icon = k.icon;
        return (
          <div key={idx} className={`adms-kpi-tile ${k.tint}`}>
            <div className={`adms-kpi-circle ${k.tint}`}>
              <Icon size={19} />
            </div>
            <div>
              <div className="adms-kpi-num">{k.value}</div>
              <div className="adms-kpi-sub">{k.label}</div>
              {k.trend && <div className={`adms-kpi-tr ${k.down ? 'down' : 'up'}`}>{k.trend}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StatusSwitch({ active, onToggle }) {
  return (
    <button
      type="button"
      className={`adms-switch ${active ? 'on' : ''}`}
      onClick={onToggle}
      aria-label="Toggle status"
    >
      <span className="adms-switch-knob" />
      <span className="adms-switch-txt">{active ? 'Active' : 'Inactive'}</span>
    </button>
  );
}

function FilterDropdown({ icon: Icon, value, onChange, options, ariaLabel }) {
  return (
    <div className="adms-pill-select">
      {Icon && <Icon size={14} className="adms-ps-ico" />}
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={ariaLabel}>
        {options.map((opt) => (
          <option key={opt.value ?? opt} value={opt.value ?? opt}>
            {opt.label ?? opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function DetailModal({ title, data, onClose }) {
  if (!data) return null;
  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-head">
          <h3>{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="adms-detail-list">
          {Object.entries(data).map(([k, v]) => (
            <div key={k} className="adms-detail-row">
              <span>{k}</span>
              <strong>{String(v ?? '—')}</strong>
            </div>
          ))}
        </div>
        <div className="adm-modal-actions">
          <button type="button" className="adms-green-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= 1. Categories Section (image 34 & 35) ================= */
export function CategoriesAdmin({ items, totalProducts = 0, onOpenModal, onToggleActive, onEdit, onDelete }) {
  const [viewMode, setViewMode] = useState('grid');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = items.filter((c) => {
    const qMatch = c.title.toLowerCase().includes(query.toLowerCase());
    const sMatch =
      statusFilter === 'All' || (statusFilter === 'Active' ? c.active : !c.active);
    return qMatch && sMatch;
  });

  const activeCount = items.filter((c) => c.active).length;

  return (
    <div className="adms-wrap">
      <HeroBanner
        title="Categories"
        subtitle="Manage your product categories and keep your store organized."
      />
      <KpiRow
        items={[
          { label: 'Total Categories', value: items.length, tint: 'green', icon: LayoutGrid },
          { label: 'Total Products', value: totalProducts, tint: 'mint', icon: Boxes },
          { label: 'Active Categories', value: activeCount, tint: 'purple', icon: CheckCircle2 },
          { label: 'Inactive Categories', value: items.length - activeCount, tint: 'rose', icon: XCircle },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          <button
            type="button"
            className={`adms-seg-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={14} /> Grid View
          </button>
          <button
            type="button"
            className={`adms-seg-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={14} /> List View
          </button>
        </div>

        <div className="adms-tools-right">
          <FilterDropdown
            icon={ListFilter}
            value={statusFilter}
            onChange={setStatusFilter}
            options={['All', 'Active', 'Inactive']}
            ariaLabel="Filter category status"
          />
          <div className="adms-search-box">
            <Search size={14} color="#7a8272" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories..."
            />
          </div>
          <button type="button" className="adms-green-btn" onClick={onOpenModal}>
            <Plus size={15} /> Add Category
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="adms-cat-grid">
          {filtered.map((cat) => (
            <div key={cat.id} className="adms-cat-card">
              <img src={cat.image} alt={cat.title} className="adms-cat-img" />
              <div className="adms-cat-name">{cat.title}</div>
              <div className="adms-cat-count">{cat.subtitle}</div>
              <div className="adms-cat-foot">
                <StatusSwitch active={cat.active} onToggle={() => onToggleActive(cat.id)} />
                <div className="adms-icon-acts">
                  <button type="button" className="adms-act edit" onClick={() => onEdit(cat)} aria-label="Edit">
                    <Pencil size={13} />
                  </button>
                  <button type="button" className="adms-act del" onClick={() => onDelete(cat.id)} aria-label="Delete">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          <button type="button" className="adms-cat-add-card" onClick={onOpenModal}>
            <span className="adms-plus-circle"><Plus size={22} color="#fff" /></span>
            <strong>Add New Category</strong>
            <span>Create a category to organize your products</span>
          </button>
        </div>
      ) : (
        <div className="adms-card-list">
          {filtered.map((cat) => (
            <div key={cat.id} className="adms-row-card">
              <img src={cat.image} alt={cat.title} className="adms-row-thumb" />
              <div className="adms-row-main">
                <strong>{cat.title}</strong>
                <span>{cat.subtitle}</span>
              </div>
              <StatusSwitch active={cat.active} onToggle={() => onToggleActive(cat.id)} />
              <div className="adms-icon-acts">
                <button type="button" className="adms-act edit" onClick={() => onEdit(cat)}><Pencil size={13} /></button>
                <button type="button" className="adms-act del" onClick={() => onDelete(cat.id)}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= 2. Products Section (image 36 & 37) ================= */
export function ProductsAdmin({ items, categories = [], onOpenModal, onToggleActive, onEdit, onDelete, onDuplicate }) {
  const [viewMode, setViewMode] = useState('list');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const filtered = items.filter((p) => {
    const qMatch = p.title.toLowerCase().includes(query.toLowerCase());
    const cMatch = catFilter === 'All' || (p.category || '').toLowerCase().includes(catFilter.toLowerCase());
    return qMatch && cMatch;
  });

  const lowStockCount = items.filter((p) => {
    const st = Number(p.stock ?? 50);
    return st > 0 && st <= 5;
  }).length;
  const outOfStockCount = items.filter((p) => Number(p.stock ?? 50) <= 0).length;

  const categoryOptions = categories.length
    ? categories.map((c) => ({ value: c.id, label: String(c.title || c.id).replace(/\n/g, ' ') }))
    : ALL_CATEGORIES.map((c) => ({ value: c.id, label: c.title.replace(/\n/g, ' ') }));

  return (
    <div className="adms-wrap">
      <HeroBanner
        title="Products"
        subtitle="Manage, add, edit and organize your store products."
      />
      <KpiRow
        items={[
          { label: 'Total Products', value: items.length, tint: 'green', icon: ShoppingBag },
          { label: 'Active', value: items.filter((p) => p.active).length, tint: 'purple', icon: CheckCircle2 },
          { label: 'Low Stock', value: lowStockCount, tint: 'amber', icon: Clock },
          { label: 'Out of Stock', value: outOfStockCount, tint: 'rose', icon: AlertTriangle },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          <button
            type="button"
            className={`adms-seg-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={14} /> Grid View
          </button>
          <button
            type="button"
            className={`adms-seg-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={14} /> List View
          </button>
        </div>

        <div className="adms-tools-right">
          <FilterDropdown
            icon={Filter}
            value={catFilter}
            onChange={setCatFilter}
            options={[
              { value: 'All', label: 'All Categories' },
              ...categoryOptions,
            ]}
            ariaLabel="Filter category"
          />
          <div className="adms-search-box">
            <Search size={14} color="#7a8272" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..." />
          </div>
          <button type="button" className="adms-green-btn" onClick={onOpenModal}>
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="adms-table-wrap">
          <table className="adms-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, idx) => (
                <tr key={p.id}>
                  <td>
                    <div className="adms-tbl-prod">
                      <img src={p.image} alt={p.title} />
                      <div>
                        <strong>{p.title}</strong>
                        <span>SKU: OB-{101 + idx}</span>
                      </div>
                    </div>
                  </td>
                  <td><span className="adms-cat-pill">{p.category || 'Organic'}</span></td>
                  <td><strong>{p.subtitle}</strong></td>
                  <td>
                    <span className={`adms-stock-pill ${idx % 4 === 3 ? 'low' : 'ok'}`}>
                      {idx % 4 === 3 ? 'Low Stock (8)' : 'In Stock (120)'}
                    </span>
                  </td>
                  <td><StatusSwitch active={p.active} onToggle={() => onToggleActive(p.id)} /></td>
                  <td>
                    <div className="adms-icon-acts">
                      <button type="button" className="adms-act edit" onClick={() => onEdit(p)}><Pencil size={13} /></button>
                      <button type="button" className="adms-act copy" onClick={() => onDuplicate(p)}><Copy size={13} /></button>
                      <button type="button" className="adms-act del" onClick={() => onDelete(p.id)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="adms-cat-grid">
          {filtered.map((p) => (
            <div key={p.id} className="adms-cat-card">
              <img src={p.image} alt={p.title} className="adms-cat-img" />
              <div className="adms-cat-name">{p.title}</div>
              <div className="adms-cat-count">{p.subtitle}</div>
              <div className="adms-cat-foot">
                <StatusSwitch active={p.active} onToggle={() => onToggleActive(p.id)} />
                <div className="adms-icon-acts">
                  <button type="button" className="adms-act edit" onClick={() => onEdit(p)}><Pencil size={13} /></button>
                  <button type="button" className="adms-act del" onClick={() => onDelete(p.id)}><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= 3. Customers Section (image 38 & 39) ================= */
function CustomerTypeBadge({ type }) {
  const t = (type || 'Loyal').toLowerCase();
  if (t.includes('vip')) {
    return (
      <span className="adms-type-badge gold">
        <Crown size={12} /> VIP
      </span>
    );
  }
  if (t.includes('loyal')) {
    return (
      <span className="adms-type-badge gold">
        <Award size={12} /> Loyal
      </span>
    );
  }
  if (t.includes('repeat') || t.includes('return')) {
    return (
      <span className="adms-type-badge green">
        <RefreshCw size={12} /> {type}
      </span>
    );
  }
  return (
    <span className="adms-type-badge purple">
      <UserPlus size={12} /> {type || 'New'}
    </span>
  );
}

export function CustomersAdmin({ items, onOpenModal, onToggleActive, onEdit, onDelete }) {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('This Month');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewing, setViewing] = useState(null);

  const filtered = items.filter((c) => {
    const qMatch =
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      (c.phone || '').toLowerCase().includes(query.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(query.toLowerCase());
    const tabMatch =
      tab === 'All' ||
      (tab === 'Top' && ['Loyal', 'VIP', 'Repeat', 'Returning'].includes(c.type)) ||
      (tab === 'Inactive' && !c.active);
    const typeMatch =
      typeFilter === 'All' || (c.type || '').toLowerCase() === typeFilter.toLowerCase();
    const statusMatch =
      statusFilter === 'All' || (statusFilter === 'Active' ? c.active : !c.active);
    return qMatch && tabMatch && typeMatch && statusMatch;
  });

  const handleExport = () => {
    exportRowsToCsv(
      'organic-bandi-customers.csv',
      ['Customer', 'Phone', 'Email', 'Orders', 'Total Spent', 'Type', 'Status'],
      filtered.map((c) => [
        c.title,
        c.phone || '+91 98765 43210',
        c.email || 'customer@gmail.com',
        c.orders || 1,
        c.spent || '₹0',
        c.type || 'Loyal',
        c.active ? 'Active' : 'Inactive',
      ])
    );
  };

  return (
    <div className="adms-wrap">
      <HeroBanner
        title="Customers"
        subtitle="Manage your store customers, view their details, orders and activity."
      />
      <KpiRow
        items={[
          { label: 'Total Customers', value: items.length, tint: 'green', icon: Users },
          { label: 'New Customers (This Month)', value: items.filter((c) => c.type === 'New').length, tint: 'purple', icon: UserPlus },
          { label: 'Repeat Customers', value: items.filter((c) => (c.orders || 0) > 1).length, tint: 'amber', icon: ShoppingCart },
          { label: 'Loyal Customers', value: items.filter((c) => c.type === 'Loyal' || c.type === 'VIP').length, tint: 'rose', icon: Award },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {[
            { id: 'All', label: 'All Customers', icon: Users },
            { id: 'Top', label: 'Top Customers', icon: Star },
            { id: 'Inactive', label: 'Inactive', icon: XCircle },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`adms-seg-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="adms-tools-right">
          <div className="adms-search-box">
            <Search size={14} color="#7a8272" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers..." />
          </div>
          <button type="button" className="adms-outline-btn" onClick={handleExport}>
            <Download size={14} /> Export
          </button>
          <button type="button" className="adms-green-btn" onClick={onOpenModal}>
            <Plus size={15} /> Add Customer
          </button>
        </div>
      </div>

      {/* Filter Pills Bar (This Month + Customer Type + All Status) */}
      <div className="adms-filter-row">
        <FilterDropdown
          icon={Calendar}
          value={monthFilter}
          onChange={setMonthFilter}
          options={['This Month', 'Last 7 Days', 'This Year', 'All Time']}
          ariaLabel="Filter by timeframe"
        />
        <FilterDropdown
          icon={Filter}
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { value: 'All', label: 'Customer Type' },
            { value: 'Loyal', label: 'Loyal' },
            { value: 'VIP', label: 'VIP' },
            { value: 'Returning', label: 'Returning' },
            { value: 'Repeat', label: 'Repeat' },
            { value: 'New', label: 'New' },
          ]}
          ariaLabel="Filter by customer type"
        />
        <FilterDropdown
          icon={ListFilter}
          value={statusFilter}
          onChange={setStatusFilter}
          options={['All', 'Active', 'Inactive']}
          ariaLabel="Filter by status"
        />
      </div>

      {/* Desktop Table */}
      <div className="adms-table-wrap adms-desktop-only">
        <table className="adms-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact Details</th>
              <th>Total Orders</th>
              <th>Total Spent</th>
              <th>Last Order</th>
              <th>Customer Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, idx) => (
              <tr key={c.id}>
                <td>
                  <div className="adms-tbl-prod">
                    <img src={c.image} alt={c.title} style={{ borderRadius: '50%' }} />
                    <div>
                      <strong>{c.title}</strong>
                      <span>#CUST-{1001 + idx}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{ fontSize: 12 }}>
                    {c.phone || '+91 98765 43210'}
                    <br />
                    {c.email || 'customer@gmail.com'}
                  </span>
                </td>
                <td><strong>{c.orders || 12} Orders</strong></td>
                <td><strong>{c.spent || '₹4,860'}</strong></td>
                <td>
                  <span style={{ fontSize: 12 }}>
                    <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {c.lastOrder || '24 Dec 2026'}
                  </span>
                </td>
                <td><CustomerTypeBadge type={c.type || 'Loyal'} /></td>
                <td><StatusSwitch active={c.active} onToggle={() => onToggleActive(c.id)} /></td>
                <td>
                  <div className="adms-icon-acts">
                    <button
                      type="button"
                      className="adms-act view"
                      aria-label="View customer"
                      onClick={() =>
                        setViewing({
                          Customer: c.title,
                          ID: `#CUST-${1001 + idx}`,
                          Phone: c.phone || '+91 98765 43210',
                          Email: c.email || 'customer@gmail.com',
                          Orders: `${c.orders || 12} Orders`,
                          'Total Spent': c.spent || '₹4,860',
                          'Customer Type': c.type || 'Loyal',
                          'Last Order': c.lastOrder || '24 Dec 2026',
                          Status: c.active ? 'Active' : 'Inactive',
                        })
                      }
                    >
                      <Eye size={13} />
                    </button>
                    <button type="button" className="adms-act edit" aria-label="Edit customer" onClick={() => onEdit(c)}>
                      <Pencil size={13} />
                    </button>
                    <button type="button" className="adms-act del" aria-label="Delete customer" onClick={() => onDelete(c.id)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards (image 39) */}
      <div className="adms-mobile-cards adms-mobile-only">
        {filtered.map((c, idx) => (
          <div key={c.id} className="adms-mcard">
            <div className="adms-mcard-top">
              <img src={c.image} alt={c.title} className="adms-mcard-avatar" />
              <div className="adms-mcard-id">
                <strong>{c.title}</strong>
                <span>#CUST-{1001 + idx}</span>
                <span>{c.phone || '+91 98765 43210'}</span>
                <span>{c.email || 'customer@gmail.com'}</span>
              </div>
              <CustomerTypeBadge type={c.type || 'Loyal'} />
            </div>
            <div className="adms-mcard-stats">
              <span className="adms-mstat">
                <ShoppingCart size={13} color="#3b7a1e" /> <strong>{c.orders || 12} Orders</strong>
              </span>
              <span className="adms-mstat">
                <strong>{c.spent || '₹4,860'}</strong>
              </span>
              <span className="adms-mstat">
                <Calendar size={12} color="#673b11" /> {c.lastOrder || '24 Dec 2026'}
              </span>
            </div>
            <div className="adms-mcard-foot">
              <StatusSwitch active={c.active} onToggle={() => onToggleActive(c.id)} />
              <div className="adms-icon-acts">
                <button
                  type="button"
                  className="adms-act view"
                  aria-label="View"
                  onClick={() =>
                    setViewing({
                      Customer: c.title,
                      Phone: c.phone || '+91 98765 43210',
                      Email: c.email || 'customer@gmail.com',
                      Orders: `${c.orders || 12} Orders`,
                      Spent: c.spent || '₹4,860',
                      Type: c.type || 'Loyal',
                      Status: c.active ? 'Active' : 'Inactive',
                    })
                  }
                >
                  <Eye size={13} />
                </button>
                <button type="button" className="adms-act edit" aria-label="Edit" onClick={() => onEdit(c)}>
                  <Pencil size={13} />
                </button>
                <button type="button" className="adms-act del" aria-label="Delete" onClick={() => onDelete(c.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <DetailModal title="Customer Details" data={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

/* ================= 4. Payments & Transactions (image 40 & 41) ================= */
export function PaymentsAdmin({ items, onExportCsv }) {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('This Month');
  const [viewing, setViewing] = useState(null);

  const filtered = items.filter((t) => {
    const qMatch =
      (t.title || '').toLowerCase().includes(query.toLowerCase()) ||
      (t.txnId || '').toLowerCase().includes(query.toLowerCase()) ||
      (t.customer || '').toLowerCase().includes(query.toLowerCase());
    if (tab === 'Payments') return qMatch && (t.status === 'Paid' || t.status === 'Successful');
    if (tab === 'Refunds') return qMatch && (t.status === 'Failed' || t.status === 'Refunded');
    return qMatch;
  });

  const totalAmount = items.reduce((s, t) => s + Number(t.amount || 0), 0);
  const paidAmount = items
    .filter((t) => t.status === 'Paid' || t.status === 'Successful')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const refundAmount = items
    .filter((t) => t.status === 'Failed' || t.status === 'Refunded')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  return (
    <div className="adms-wrap">
      <HeroBanner title="Payments & Transactions" subtitle="Track all payments, transactions, refunds and settlements in one place." />
      <KpiRow
        items={[
          { label: 'Total Payments', value: `₹${totalAmount.toLocaleString('en-IN')}`, tint: 'green', icon: IndianRupee },
          { label: 'Successful Payments', value: `₹${paidAmount.toLocaleString('en-IN')}`, tint: 'purple', icon: CheckCircle2 },
          { label: 'Refunds / Failed', value: `₹${refundAmount.toLocaleString('en-IN')}`, tint: 'amber', icon: AlertTriangle },
          { label: 'Total Transactions', value: items.length, tint: 'rose', icon: Clock },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {['All', 'Payments', 'Refunds', 'Settlements'].map((t) => (
            <button key={t} type="button" className={`adms-seg-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'All' ? 'All Transactions' : t}
            </button>
          ))}
        </div>
        <div className="adms-tools-right">
          <FilterDropdown
            icon={Calendar}
            value={monthFilter}
            onChange={setMonthFilter}
            options={['This Month', 'Last 7 Days', 'This Year', 'All Time']}
            ariaLabel="Filter payment month"
          />
          <div className="adms-search-box">
            <Search size={14} color="#7a8272" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search transaction ID, order ID..." />
          </div>
          <button type="button" className="adms-green-btn" onClick={onExportCsv}>
            <Download size={14} /> Export Report
          </button>
        </div>
      </div>

      <div className="adms-table-wrap">
        <table className="adms-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date &amp; Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id}>
                <td><strong>{t.txnId || t.id}</strong></td>
                <td>{t.customer || t.title}</td>
                <td><strong>₹{t.amount || 520}</strong></td>
                <td><span className="adms-cat-pill">{t.method || 'UPI'}</span></td>
                <td>
                  <span className={`adms-stock-pill ${t.status === 'Failed' || t.status === 'Refunded' ? 'low' : 'ok'}`}>
                    {t.status || 'Paid'}
                  </span>
                </td>
                <td style={{ fontSize: 11.5 }}>{t.date || '26 Dec 2026, 11:42 AM'}</td>
                <td>
                  <button
                    type="button"
                    className="adms-act view"
                    aria-label="View transaction"
                    onClick={() =>
                      setViewing({
                        'Transaction ID': t.txnId || t.id,
                        Customer: t.customer || t.title,
                        Amount: `₹${t.amount || 520}`,
                        Method: t.method || 'UPI',
                        Status: t.status || 'Paid',
                        Date: t.date || '26 Dec 2026',
                      })
                    }
                  >
                    <Eye size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DetailModal title="Transaction Details" data={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

/* ================= 5. Catering Management (image 42 & 43) ================= */
function EventTypeBadge({ eventType }) {
  const e = (eventType || '').toLowerCase();
  if (e.includes('wedding')) {
    return <span className="adms-type-badge gold"><Heart size={12} /> {eventType}</span>;
  }
  if (e.includes('corporate')) {
    return <span className="adms-type-badge blue"><Building2 size={12} /> {eventType}</span>;
  }
  if (e.includes('birthday')) {
    return <span className="adms-type-badge rose"><Cake size={12} /> {eventType}</span>;
  }
  if (e.includes('engage')) {
    return <span className="adms-type-badge gold"><Gem size={12} /> {eventType}</span>;
  }
  return <span className="adms-type-badge green"><Calendar size={12} /> {eventType || 'Event'}</span>;
}

const DEFAULT_CATERING_ORDERS = [
  {
    id: 'CAT-10056',
    customer: 'Priya Reddy',
    phone: '+91 98765 43210',
    eventType: 'Wedding',
    eventDate: '28 Dec 2026',
    eventTime: '12:30 PM',
    location: 'Tellapur',
    guests: 500,
    pkg: 'Premium Vegetarian',
    advanceAmount: 150000,
    status: 'Confirmed',
    image: '/images/catering-bg.png',
  },
  {
    id: 'CAT-10055',
    customer: 'Rahul Kumar',
    phone: '+91 91234 56789',
    eventType: 'Corporate',
    eventDate: '22 Dec 2026',
    eventTime: '01:00 PM',
    location: 'Gachibowli',
    guests: 150,
    pkg: 'Corporate Meal',
    advanceAmount: 45000,
    status: 'In Progress',
    image: '/images/catering-bg.png',
  },
  {
    id: 'CAT-10054',
    customer: 'Sneha Varma',
    phone: '+91 99887 66554',
    eventType: 'Birthday',
    eventDate: '20 Dec 2026',
    eventTime: '07:00 PM',
    location: 'Kondapur',
    guests: 80,
    pkg: 'Birthday Special',
    advanceAmount: 24000,
    status: 'Confirmed',
    image: '/images/catering-bg.png',
  },
  {
    id: 'CAT-10053',
    customer: 'Arjun Sai',
    phone: '+91 98765 12345',
    eventType: 'Engagement',
    eventDate: '18 Dec 2026',
    eventTime: '11:00 AM',
    location: 'Madhapur',
    guests: 200,
    pkg: 'Traditional Veg Menu',
    advanceAmount: 72000,
    status: 'Pending',
    image: '/images/catering-bg.png',
  },
];

export function CateringAdmin({
  cateringMenu,
  bookings,
  onAddMenu,
  onEditMenu,
  onDeleteMenu,
}) {
  const [tab, setTab] = useState('orders');
  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('All Dates');
  const [locFilter, setLocFilter] = useState('All Locations');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [orders, setOrders] = useState(() =>
    (bookings || []).map((b) => ({
      ...b,
      customer: b.customerName || 'Customer',
      phone: b.phone || '+91 8179993229',
      location: b.location || 'Hyderabad',
      pkg: b.packageName || 'Organic Feast',
      status: b.status || 'Confirmed',
      image: '/images/catering-bg.png',
    }))
  );
  const [viewing, setViewing] = useState(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [desc, setDesc] = useState('');
  const [editId, setEditId] = useState(null);

  const filteredOrders = orders.filter((o) => {
    const qMatch =
      (o.id || '').toLowerCase().includes(query.toLowerCase()) ||
      (o.customer || '').toLowerCase().includes(query.toLowerCase()) ||
      (o.eventType || '').toLowerCase().includes(query.toLowerCase());
    const lMatch = locFilter === 'All Locations' || o.location === locFilter;
    const sMatch = statusFilter === 'All Status' || o.status === statusFilter;
    return qMatch && lMatch && sMatch;
  });

  const handleSubmitMenu = (e) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    if (editId) {
      onEditMenu({ id: editId, name: name.trim(), pricePerPlate: Number(price), desc: desc.trim() });
      setEditId(null);
    } else {
      onAddMenu({ name: name.trim(), pricePerPlate: Number(price), desc: desc.trim() });
    }
    setName('');
    setPrice('');
    setDesc('');
  };

  const handleExport = () => {
    exportRowsToCsv(
      'organic-bandi-catering.csv',
      ['Order ID', 'Customer', 'Event Type', 'Event Date', 'Guests', 'Package', 'Amount', 'Status'],
      filteredOrders.map((o) => [
        o.id,
        o.customer,
        o.eventType,
        o.eventDate,
        o.guests,
        o.pkg,
        `₹${o.advanceAmount}`,
        o.status,
      ])
    );
  };

  const cycleStatus = (id) => {
    const seq = ['Pending', 'Confirmed', 'In Progress', 'Completed'];
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, status: seq[(seq.indexOf(o.status) + 1) % seq.length] } : o
      )
    );
  };

  return (
    <div className="adms-wrap">
      <HeroBanner
        title="Catering Management"
        subtitle="Manage catering requests, menus, events, and deliveries for bulk orders."
        img="/images/catering-bg.png"
      />
      <KpiRow
        items={[
          { label: 'Total Requests', value: orders.length, tint: 'green', icon: UtensilsCrossed },
          { label: 'Confirmed Orders', value: orders.filter((o) => o.status === 'Confirmed').length, tint: 'purple', icon: CheckCircle2 },
          { label: 'In Progress', value: orders.filter((o) => o.status === 'In Progress').length, tint: 'amber', icon: Truck },
          { label: 'Completed (This Month)', value: orders.filter((o) => o.status === 'Completed').length, tint: 'rose', icon: CheckCircle2 },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {[
            { id: 'orders', label: 'Catering Orders', icon: UtensilsCrossed },
            { id: 'menu', label: `Menu & Packages (${cateringMenu.length})`, icon: FileText },
            { id: 'events', label: 'Event Types', icon: Calendar },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`adms-seg-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="adms-tools-right">
          <button type="button" className="adms-outline-btn" onClick={handleExport}>
            <Download size={14} /> Export
          </button>
          <button type="button" className="adms-green-btn" onClick={() => setTab('menu')}>
            <Plus size={15} /> Create Catering Order
          </button>
        </div>
      </div>

      {tab === 'orders' && (
        <>
          <div className="adms-filter-row">
            <div className="adms-search-box" style={{ flex: 1, minWidth: 200 }}>
              <Search size={14} color="#7a8272" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by order ID, customer, event..."
              />
            </div>
            <FilterDropdown
              icon={Calendar}
              value={dateFilter}
              onChange={setDateFilter}
              options={['All Dates', 'This Week', 'This Month', 'Next Month']}
              ariaLabel="Filter dates"
            />
            <FilterDropdown
              icon={MapPin}
              value={locFilter}
              onChange={setLocFilter}
              options={['All Locations', 'Tellapur', 'Gachibowli', 'Kondapur', 'Madhapur']}
              ariaLabel="Filter locations"
            />
            <FilterDropdown
              icon={ListFilter}
              value={statusFilter}
              onChange={setStatusFilter}
              options={['All Status', 'Confirmed', 'In Progress', 'Pending', 'Completed']}
              ariaLabel="Filter status"
            />
          </div>

          <div className="adms-table-wrap adms-desktop-only">
            <table className="adms-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Event Type</th>
                  <th>Event Date</th>
                  <th>Guests</th>
                  <th>Package / Menu</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.id}</strong></td>
                    <td>
                      <strong>{b.customer}</strong>
                      <div style={{ fontSize: 11.5, color: '#6b7265' }}>{b.phone}</div>
                    </td>
                    <td><EventTypeBadge eventType={b.eventType} /></td>
                    <td>
                      <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {b.eventDate}
                    </td>
                    <td><Users size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{b.guests}</td>
                    <td>{b.pkg}</td>
                    <td><strong>₹{Number(b.advanceAmount || 0).toLocaleString('en-IN')}</strong></td>
                    <td>
                      <span className={`adms-stock-pill ${b.status === 'Pending' ? 'low' : 'ok'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div className="adms-icon-acts">
                        <button
                          type="button"
                          className="adms-act view"
                          aria-label="View order"
                          onClick={() =>
                            setViewing({
                              'Order ID': b.id,
                              Customer: `${b.customer} (${b.phone})`,
                              Event: b.eventType,
                              Date: `${b.eventDate} • ${b.eventTime || ''}`,
                              Location: b.location || 'Hyderabad',
                              Guests: `${b.guests} Guests`,
                              Package: b.pkg,
                              Amount: `₹${Number(b.advanceAmount || 0).toLocaleString('en-IN')}`,
                              Status: b.status,
                            })
                          }
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          type="button"
                          className="adms-act edit"
                          aria-label="Update status"
                          title="Cycle status"
                          onClick={() => cycleStatus(b.id)}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="adms-act del"
                          aria-label="Delete order"
                          onClick={() => setOrders((prev) => prev.filter((x) => x.id !== b.id))}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="adms-mobile-cards adms-mobile-only">
            {filteredOrders.map((b) => (
              <div key={b.id} className="adms-mcard">
                <div className="adms-mcard-top">
                  <img src={b.image || '/images/catering-bg.png'} alt={b.eventType} className="adms-row-thumb" />
                  <div className="adms-mcard-id">
                    <strong>{b.id}</strong>
                    <span>{b.customer}</span>
                    <span><Calendar size={11} /> {b.eventDate}</span>
                    <span><Users size={11} /> {b.guests} Guests</span>
                  </div>
                  <span className={`adms-stock-pill ${b.status === 'Pending' ? 'low' : 'ok'}`}>{b.status}</span>
                </div>
                <div className="adms-mcard-foot">
                  <div>
                    <EventTypeBadge eventType={b.eventType} />
                    <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>
                      {b.pkg} &bull; ₹{Number(b.advanceAmount || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="adms-icon-acts">
                    <button
                      type="button"
                      className="adms-act view"
                      onClick={() =>
                        setViewing({
                          'Order ID': b.id,
                          Customer: b.customer,
                          Event: b.eventType,
                          Date: b.eventDate,
                          Guests: b.guests,
                          Package: b.pkg,
                          Amount: `₹${b.advanceAmount}`,
                          Status: b.status,
                        })
                      }
                    >
                      <Eye size={13} />
                    </button>
                    <button type="button" className="adms-act edit" onClick={() => cycleStatus(b.id)}>
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="adms-act del"
                      onClick={() => setOrders((prev) => prev.filter((x) => x.id !== b.id))}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'events' && (
        <div className="adms-cat-grid">
          {['Wedding', 'Corporate', 'Birthday', 'Engagement', 'Housewarming'].map((ev) => (
            <div key={ev} className="adms-cat-card" style={{ padding: 14 }}>
              <EventTypeBadge eventType={ev} />
              <div className="adms-cat-name" style={{ marginTop: 8 }}>{ev} Catering</div>
              <div className="adms-cat-count">Custom 100% organic buffets &amp; live counters</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'menu' && (
        <div className="adm-panel-card">
          <form className="adm-crud-form" onSubmit={handleSubmitMenu}>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Menu Package Name..." className="addr-input" />
            <input required type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price / Plate (₹)" className="addr-input" />
            <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Included dishes..." className="addr-input" />
            <button type="submit" className="adms-green-btn">
              <Plus size={14} /> {editId ? 'Update Menu' : 'Add Menu'}
            </button>
          </form>
          <div className="adms-card-list">
            {cateringMenu.map((m) => (
              <div key={m.id} className="adms-row-card">
                <img src={m.image} alt={m.name} className="adms-row-thumb" />
                <div className="adms-row-main">
                  <strong>{m.name}</strong>
                  <span>₹{m.pricePerPlate}/plate &bull; {m.desc}</span>
                </div>
                <div className="adms-icon-acts">
                  <button
                    type="button"
                    className="adms-act edit"
                    onClick={() => {
                      setEditId(m.id);
                      setName(m.name);
                      setPrice(String(m.pricePerPlate));
                      setDesc(m.desc || '');
                    }}
                  >
                    <Pencil size={13} />
                  </button>
                  <button type="button" className="adms-act del" onClick={() => onDeleteMenu(m.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <DetailModal title="Catering Order Details" data={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

/* ================= 6. Customer Support (image 44 & 45) ================= */
export function SupportAdmin({ tickets, onResolveTicket, supportMessages, onSendChat }) {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState('All Time');
  const [catFilter, setCatFilter] = useState('All Categories');
  const [prioFilter, setPrioFilter] = useState('All Priority');
  const [answers, setAnswers] = useState({});
  const [chatText, setChatText] = useState('');
  const [viewing, setViewing] = useState(null);
  const [localTickets, setLocalTickets] = useState([]);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newSubj, setNewSubj] = useState('');
  const [newCat, setNewCat] = useState('Order');
  const [newPrio, setNewPrio] = useState('High');

  const mergedTickets = [...localTickets, ...tickets].map((t, idx) => ({
    ...t,
    customer: t.customer || ['Priya Reddy', 'Rahul Kumar', 'Sneha Varma'][idx % 3],
    phone: t.phone || '+91 98765 43210',
    category: t.category || ['Order', 'Product', 'Refund', 'Delivery'][idx % 4],
    priority: t.priority || ['High', 'Medium', 'Low'][idx % 3],
    assignedTo: t.assignedTo || ['Anitha', 'Vikram', 'Suresh'][idx % 3],
    createdAt: t.createdAt || '26 Dec 2026, 10:24 AM',
  }));

  const filtered = mergedTickets.filter((t) => {
    const tMatch = tab === 'All' || tab === 'Live Chat' || t.status === tab;
    const qMatch =
      (t.id || '').toLowerCase().includes(query.toLowerCase()) ||
      (t.subject || '').toLowerCase().includes(query.toLowerCase()) ||
      (t.customer || '').toLowerCase().includes(query.toLowerCase());
    const cMatch = catFilter === 'All Categories' || t.category === catFilter;
    const pMatch = prioFilter === 'All Priority' || t.priority === prioFilter;
    return tMatch && qMatch && cMatch && pMatch;
  });

  const handleExport = () => {
    exportRowsToCsv(
      'organic-bandi-support-tickets.csv',
      ['Ticket ID', 'Customer', 'Subject', 'Category', 'Priority', 'Status', 'Assigned To', 'Created On'],
      filtered.map((t) => [t.id, t.customer, t.subject, t.category, t.priority, t.status, t.assignedTo, t.createdAt])
    );
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!newSubj.trim()) return;
    setLocalTickets((prev) => [
      {
        id: `SUP-${Math.floor(10250 + Math.random() * 500)}`,
        subject: newSubj.trim(),
        category: newCat,
        priority: newPrio,
        status: 'Open',
        customer: 'Priya Reddy',
        assignedTo: 'Anitha',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    setNewSubj('');
    setShowNewTicket(false);
  };

  return (
    <div className="adms-wrap">
      <HeroBanner title="Customer Support" subtitle="Manage customer queries, complaints, and service requests efficiently." />
      <KpiRow
        items={[
          { label: 'Total Tickets', value: mergedTickets.length, tint: 'green', icon: Headphones },
          { label: 'Resolved', value: mergedTickets.filter((t) => t.status === 'Resolved').length, tint: 'purple', icon: CheckCircle2 },
          { label: 'In Progress', value: mergedTickets.filter((t) => t.status === 'In Progress').length, tint: 'amber', icon: Clock },
          { label: 'Open', value: mergedTickets.filter((t) => t.status === 'Open').length, tint: 'rose', icon: AlertTriangle },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {[
            { id: 'All', label: 'All Tickets', icon: List },
            { id: 'Open', label: 'Open', icon: AlertTriangle },
            { id: 'In Progress', label: 'In Progress', icon: Clock },
            { id: 'Resolved', label: 'Resolved', icon: CheckCircle2 },
            { id: 'Live Chat', label: 'Live Chat', icon: MessageSquare },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} type="button" className={`adms-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="adms-tools-right">
          <button type="button" className="adms-outline-btn" onClick={handleExport}>
            <Download size={14} /> Export Report
          </button>
          <button type="button" className="adms-green-btn" onClick={() => setShowNewTicket((s) => !s)}>
            <Plus size={15} /> Create Ticket
          </button>
        </div>
      </div>

      {showNewTicket && (
        <form className="adm-crud-form" onSubmit={handleCreateTicket}>
          <input required value={newSubj} onChange={(e) => setNewSubj(e.target.value)} placeholder="Ticket Subject..." className="addr-input" />
          <select value={newCat} onChange={(e) => setNewCat(e.target.value)} className="addr-input">
            <option>Order</option>
            <option>Product</option>
            <option>Refund</option>
            <option>Delivery</option>
            <option>Catering</option>
          </select>
          <select value={newPrio} onChange={(e) => setNewPrio(e.target.value)} className="addr-input">
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <button type="submit" className="adms-green-btn">Save Ticket</button>
        </form>
      )}

      {tab === 'Live Chat' ? (
        <div className="adm-panel-card">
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
          <form
            className="adm-inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatText.trim()) return;
              onSendChat(chatText);
              setChatText('');
            }}
          >
            <input value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Reply to customer as Admin..." className="addr-input" />
            <button type="submit" className="adms-green-btn"><MessageSquare size={14} /> Send</button>
          </form>
        </div>
      ) : (
        <>
          <div className="adms-filter-row">
            <div className="adms-search-box" style={{ flex: 1, minWidth: 200 }}>
              <Search size={14} color="#7a8272" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by ticket ID, customer, subject..." />
            </div>
            <FilterDropdown
              icon={Calendar}
              value={timeFilter}
              onChange={setTimeFilter}
              options={['All Time', 'Today', 'This Week', 'This Month']}
              ariaLabel="Filter ticket time"
            />
            <FilterDropdown
              icon={Tag}
              value={catFilter}
              onChange={setCatFilter}
              options={['All Categories', 'Order', 'Product', 'Refund', 'Delivery', 'Catering']}
              ariaLabel="Filter ticket category"
            />
            <FilterDropdown
              icon={Layers}
              value={prioFilter}
              onChange={setPrioFilter}
              options={['All Priority', 'High', 'Medium', 'Low']}
              ariaLabel="Filter ticket priority"
            />
          </div>

          <div className="adms-table-wrap adms-desktop-only">
            <table className="adms-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.id}</strong></td>
                    <td>
                      <strong>{t.customer}</strong>
                      <div style={{ fontSize: 11.5, color: '#6b7265' }}>{t.phone}</div>
                    </td>
                    <td>
                      <strong>{t.subject}</strong>
                      {t.answer && <div style={{ fontSize: 11.5, color: '#3b7a1e' }}>Reply: {t.answer}</div>}
                    </td>
                    <td><span className="adms-cat-pill">{t.category}</span></td>
                    <td>
                      <span className={`adms-prio-pill ${t.priority.toLowerCase()}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`adms-stock-pill ${t.status === 'Resolved' ? 'ok' : 'low'}`}>
                        {t.status}
                      </span>
                    </td>
                    <td>{t.assignedTo}</td>
                    <td>
                      <div className="adms-icon-acts">
                        <button
                          type="button"
                          className="adms-act view"
                          aria-label="View ticket"
                          onClick={() =>
                            setViewing({
                              'Ticket ID': t.id,
                              Customer: t.customer,
                              Subject: t.subject,
                              Category: t.category,
                              Priority: t.priority,
                              Status: t.status,
                              'Assigned To': t.assignedTo,
                              Reply: t.answer || 'Pending reply',
                            })
                          }
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          type="button"
                          className="adms-act edit"
                          aria-label="Resolve ticket"
                          onClick={() =>
                            onResolveTicket(
                              t.id,
                              (answers[t.id] || '').trim() || 'Resolved by Support Admin.'
                            )
                          }
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="adms-act del"
                          aria-label="Delete ticket"
                          onClick={() => setLocalTickets((p) => p.filter((x) => x.id !== t.id))}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="adms-mobile-cards adms-mobile-only">
            {filtered.map((t) => (
              <div key={t.id} className="adms-mcard">
                <div className="adms-mcard-top" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <strong>{t.id} &bull; {t.customer}</strong>
                    <div style={{ fontSize: 12, color: '#673b11' }}>{t.subject}</div>
                  </div>
                  <span className={`adms-stock-pill ${t.status === 'Resolved' ? 'ok' : 'low'}`}>{t.status}</span>
                </div>
                <div className="adms-mcard-stats">
                  <span className="adms-cat-pill">{t.category}</span>
                  <span className={`adms-prio-pill ${t.priority.toLowerCase()}`}>{t.priority}</span>
                  <span style={{ fontSize: 11.5, color: '#6b7265' }}><Clock size={11} /> {t.createdAt}</span>
                </div>
                {!t.answer ? (
                  <div className="adm-inline-form" style={{ marginBottom: 0 }}>
                    <input
                      value={answers[t.id] || ''}
                      onChange={(e) => setAnswers((p) => ({ ...p, [t.id]: e.target.value }))}
                      placeholder="Type answer to resolve..."
                      className="addr-input"
                    />
                    <button
                      type="button"
                      className="adms-green-btn"
                      onClick={() => onResolveTicket(t.id, (answers[t.id] || '').trim() || 'Resolved by Admin.')}
                    >
                      Resolve
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: '#3b7a1e', fontWeight: 600 }}>Reply: {t.answer}</div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <DetailModal title="Support Ticket Details" data={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

/* ================= 7. Ratings & Reviews (image 46) ================= */
export function ReviewsAdmin({ reviews, onDeleteReview }) {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState('All Time');
  const [starFilter, setStarFilter] = useState('All Ratings');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [reviewStates, setReviewStates] = useState({});
  const [viewing, setViewing] = useState(null);

  const enriched = reviews.map((r, idx) => ({
    ...r,
    product: r.product || ['Organic Tomatoes', 'Organic Spinach', 'Catering Service', 'Organic Bananas'][idx % 4],
    status: reviewStates[r.id] || r.status || 'Published',
    type: r.type || (idx % 3 === 2 ? 'Catering Reviews' : 'Product Reviews'),
  }));

  const filtered = enriched.filter((r) => {
    const tabMatch = tab === 'All' || r.type === tab;
    const qMatch =
      r.name.toLowerCase().includes(query.toLowerCase()) ||
      r.comment.toLowerCase().includes(query.toLowerCase()) ||
      r.product.toLowerCase().includes(query.toLowerCase());
    const starMatch = starFilter === 'All Ratings' || String(r.rating) === starFilter;
    const sMatch = statusFilter === 'All Status' || r.status === statusFilter;
    return tabMatch && qMatch && starMatch && sMatch;
  });

  const handleExport = () => {
    exportRowsToCsv(
      'organic-bandi-reviews.csv',
      ['Customer', 'Product', 'Rating', 'Comment', 'Status'],
      filtered.map((r) => [r.name, r.product, `${r.rating} Stars`, r.comment, r.status])
    );
  };

  return (
    <div className="adms-wrap">
      <HeroBanner title="Ratings & Reviews" subtitle="Track customer ratings, reviews and feedback for your products and services." />
      <KpiRow
        items={[
          {
            label: 'Average Rating',
            value: reviews.length
              ? `${(reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1)} ★`
              : '0.0 ★',
            tint: 'green',
            icon: Star,
          },
          { label: 'Total Reviews', value: reviews.length, tint: 'purple', icon: MessageSquare },
          { label: '5 ★ Ratings', value: reviews.filter((r) => Number(r.rating) === 5).length, tint: 'amber', icon: Star },
          { label: 'Reviewed Customers', value: reviews.length, tint: 'rose', icon: Users },
        ]}
      />

      {/* Rating Breakdown + Trend */}
      <div className="adms-rev-top-grid">
        <div className="adm-panel-card">
          <div className="adm-panel-head"><span>Rating Breakdown</span></div>
          {[
            { stars: 5, pct: 85.5, count: '1,067' },
            { stars: 4, pct: 7.7, count: '96' },
            { stars: 3, pct: 3.4, count: '42' },
            { stars: 2, pct: 2.0, count: '25' },
            { stars: 1, pct: 1.4, count: '17' },
          ].map((b) => (
            <div key={b.stars} className="adms-rb-row">
              <span>{b.stars} &#9733;</span>
              <div className="adm-rep-track" style={{ flex: 1 }}>
                <div className="adm-rep-fill" style={{ width: `${b.pct}%` }} />
              </div>
              <span style={{ fontSize: 11 }}>{b.count} ({b.pct}%)</span>
            </div>
          ))}
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head"><span>Ratings Trend</span><span className="adm-month-tag">Last 6 Months</span></div>
          <svg viewBox="0 0 320 110" style={{ width: '100%', height: 'auto' }}>
            <path d="M20,82 L75,70 L130,58 L185,52 L240,42 L295,30" fill="none" stroke="#3b7a1e" strokeWidth="3" />
            {[20, 75, 130, 185, 240, 295].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={[82, 70, 58, 52, 42, 30][i]} r="4.5" fill="#3b7a1e" stroke="#fff" strokeWidth="1.5" />
                <text x={x} y="104" textAnchor="middle" fontSize="10" fill="#673b11">{['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {[
            { id: 'All', label: 'All Reviews', icon: Star },
            { id: 'Product Reviews', label: 'Product Reviews', icon: Package },
            { id: 'Service Reviews', label: 'Service Reviews', icon: Headphones },
            { id: 'Catering Reviews', label: 'Catering Reviews', icon: UtensilsCrossed },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} type="button" className={`adms-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>
        <button type="button" className="adms-outline-btn" onClick={handleExport}>
          <Download size={14} /> Export
        </button>
      </div>

      <div className="adms-filter-row">
        <div className="adms-search-box" style={{ flex: 1, minWidth: 200 }}>
          <Search size={14} color="#7a8272" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by customer, product or review..." />
        </div>
        <FilterDropdown
          icon={Calendar}
          value={timeFilter}
          onChange={setTimeFilter}
          options={['All Time', 'This Month', 'Last 6 Months']}
          ariaLabel="Filter review time"
        />
        <FilterDropdown
          icon={Star}
          value={starFilter}
          onChange={setStarFilter}
          options={[
            { value: 'All Ratings', label: 'All Ratings' },
            { value: '5', label: '5 ★' },
            { value: '4', label: '4 ★' },
            { value: '3', label: '3 ★' },
            { value: '2', label: '2 ★' },
            { value: '1', label: '1 ★' },
          ]}
          ariaLabel="Filter rating stars"
        />
        <FilterDropdown
          icon={ListFilter}
          value={statusFilter}
          onChange={setStatusFilter}
          options={['All Status', 'Published', 'Pending']}
          ariaLabel="Filter review status"
        />
      </div>

      <div className="adms-card-list">
        {filtered.map((r) => (
          <div key={r.id} className="adms-row-card">
            <img src="/images/avatar-priya.jpg" alt={r.name} className="adms-row-thumb" style={{ borderRadius: '50%' }} />
            <div className="adms-row-main">
              <strong>
                {r.name} &bull; <span style={{ color: '#e69c00' }}>{'★'.repeat(r.rating)}</span>
              </strong>
              <span style={{ fontSize: 11.5, color: '#3b7a1e', fontWeight: 700 }}>{r.product} &bull; Verified Purchase</span>
              <span>{r.comment}</span>
            </div>
            <span className={`adms-stock-pill ${r.status === 'Pending' ? 'low' : 'ok'}`}>{r.status}</span>
            <div className="adms-icon-acts">
              <button
                type="button"
                className="adms-act view"
                aria-label="View review"
                onClick={() =>
                  setViewing({
                    Customer: r.name,
                    Product: r.product,
                    Rating: `${r.rating} / 5 ★`,
                    Comment: r.comment,
                    Status: r.status,
                  })
                }
              >
                <Eye size={13} />
              </button>
              <button
                type="button"
                className="adms-act edit"
                aria-label="Toggle publish status"
                title="Toggle Published / Pending"
                onClick={() =>
                  setReviewStates((prev) => ({
                    ...prev,
                    [r.id]: r.status === 'Published' ? 'Pending' : 'Published',
                  }))
                }
              >
                <Pencil size={13} />
              </button>
              <button type="button" className="adms-act del" aria-label="Delete review" onClick={() => onDeleteReview(r.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <DetailModal title="Review Details" data={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

/* ================= 8. Staff Management /staff (image 47) ================= */
function StaffRoleBadge({ role }) {
  const r = (role || '').toLowerCase();
  if (r.includes('manager')) {
    return <span className="adms-type-badge purple"><Crown size={12} /> {role}</span>;
  }
  if (r.includes('sales')) {
    return <span className="adms-type-badge blue"><UserCheck size={12} /> {role}</span>;
  }
  if (r.includes('chef')) {
    return <span className="adms-type-badge gold"><ChefHat size={12} /> {role}</span>;
  }
  if (r.includes('delivery')) {
    return <span className="adms-type-badge green"><Truck size={12} /> {role}</span>;
  }
  return <span className="adms-type-badge rose"><Headphones size={12} /> {role}</span>;
}

export function StaffAdmin({ staffList, onCreateStaff, onDeleteStaff }) {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [showForm, setShowForm] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState('Manager');
  const [dept, setDept] = useState('Operations');
  const [perms, setPerms] = useState(['Manage Products', 'Manage Orders']);

  const ALL_PERMS = ['Manage Products', 'Manage Orders', 'View Analytics', 'Customer Support', 'Website Settings'];

  const enriched = staffList.map((s) => ({
    ...s,
    status: s.status || 'Active',
    dept: s.dept || 'Operations',
    joined: s.joined || '15 Jan 2025',
  }));

  const filtered = enriched.filter((s) => {
    const tabMatch =
      tab === 'All' || tab === 'Roles & Permissions' || s.status === tab;
    const qMatch =
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.contact.toLowerCase().includes(query.toLowerCase()) ||
      s.role.toLowerCase().includes(query.toLowerCase());
    const dMatch = deptFilter === 'All Departments' || s.dept === deptFilter;
    const rMatch = roleFilter === 'All Roles' || s.role.toLowerCase().includes(roleFilter.toLowerCase());
    const sMatch = statusFilter === 'All Status' || s.status === statusFilter;
    return tabMatch && qMatch && dMatch && rMatch && sMatch;
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateStaff({
      id: `STF-${Math.floor(1005 + Math.random() * 900)}`,
      name: name.trim(),
      contact: contact.trim() || 'staff@organicbandi.com',
      role,
      dept,
      permissions: perms,
      status: 'Active',
      joined: '26 Dec 2026',
    });
    setName('');
    setContact('');
    setShowForm(false);
  };

  const handleExport = () => {
    exportRowsToCsv(
      'organic-bandi-staff.csv',
      ['Staff ID', 'Name', 'Role', 'Department', 'Contact', 'Status'],
      filtered.map((s) => [s.id, s.name, s.role, s.dept, s.contact, s.status])
    );
  };

  return (
    <div className="adms-wrap">
      <HeroBanner title="Staff Management" subtitle="Add, manage and monitor your team members, roles and access." />
      <KpiRow
        items={[
          { label: 'Total Staff', value: staffList.length + 54, tint: 'green', icon: Users },
          { label: 'Active Staff', value: staffList.length + 46, tint: 'mint', icon: CheckCircle2 },
          { label: 'On Leave', value: '4', tint: 'amber', icon: Clock },
          { label: 'Inactive', value: '4', tint: 'rose', icon: XCircle },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {[
            { id: 'All', label: 'All Staff', icon: Users },
            { id: 'Active', label: 'Active', icon: CheckCircle2 },
            { id: 'On Leave', label: 'On Leave', icon: Calendar },
            { id: 'Inactive', label: 'Inactive', icon: XCircle },
            { id: 'Roles & Permissions', label: 'Roles & Permissions', icon: ShieldCheck },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} type="button" className={`adms-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="adms-tools-right">
          <button type="button" className="adms-outline-btn" onClick={handleExport}>
            <Download size={14} /> Export
          </button>
          <button type="button" className="adms-green-btn" onClick={() => setShowForm((v) => !v)}>
            <Plus size={15} /> Add Staff
          </button>
        </div>
      </div>

      <div className="adms-filter-row">
        <div className="adms-search-box" style={{ flex: 1, minWidth: 200 }}>
          <Search size={14} color="#7a8272" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email, phone..." />
        </div>
        <FilterDropdown
          icon={Building2}
          value={deptFilter}
          onChange={setDeptFilter}
          options={['All Departments', 'Operations', 'Sales', 'Catering', 'Delivery', 'Customer Support']}
          ariaLabel="Filter department"
        />
        <FilterDropdown
          icon={Users}
          value={roleFilter}
          onChange={setRoleFilter}
          options={['All Roles', 'Manager', 'Sales Executive', 'Chef', 'Delivery Executive', 'Support Executive']}
          ariaLabel="Filter role"
        />
        <FilterDropdown
          icon={ListFilter}
          value={statusFilter}
          onChange={setStatusFilter}
          options={['All Status', 'Active', 'On Leave', 'Inactive']}
          ariaLabel="Filter staff status"
        />
      </div>

      {(showForm || tab === 'Roles & Permissions') && (
        <form className="adm-staff-form" onSubmit={handleAdd}>
          <div className="adm-inline-form" style={{ marginBottom: 8 }}>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Staff Full Name" className="addr-input" />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Email or Phone" className="addr-input" />
            <select value={role} onChange={(e) => setRole(e.target.value)} className="addr-input">
              <option>Manager</option>
              <option>Sales Executive</option>
              <option>Chef</option>
              <option>Delivery Executive</option>
              <option>Support Executive</option>
            </select>
            <select value={dept} onChange={(e) => setDept(e.target.value)} className="addr-input">
              <option>Operations</option>
              <option>Sales</option>
              <option>Catering</option>
              <option>Delivery</option>
              <option>Customer Support</option>
            </select>
          </div>
          <div className="adm-perm-title"><ShieldCheck size={14} color="#3b7a1e" /> Role-Based Permissions:</div>
          <div className="adm-perm-grid">
            {ALL_PERMS.map((p) => (
              <label key={p} className="adm-perm-chip">
                <input
                  type="checkbox"
                  checked={perms.includes(p)}
                  onChange={() => setPerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))}
                />
                <span>{p}</span>
              </label>
            ))}
          </div>
          <button type="submit" className="adms-green-btn" style={{ marginTop: 8 }}>
            <Plus size={14} /> Save Staff Member
          </button>
        </form>
      )}

      <div className="adms-table-wrap adms-desktop-only">
        <table className="adms-table">
          <thead>
            <tr>
              <th>Staff ID</th>
              <th>Staff Member</th>
              <th>Role</th>
              <th>Department</th>
              <th>Joining Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.id}</strong></td>
                <td>
                  <div className="adms-tbl-prod">
                    <img src="/images/avatar-priya.jpg" alt={s.name} style={{ borderRadius: '50%' }} />
                    <div>
                      <strong>{s.name}</strong>
                      <span>{s.contact}</span>
                    </div>
                  </div>
                </td>
                <td><StaffRoleBadge role={s.role} /></td>
                <td>{s.dept}</td>
                <td><Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{s.joined}</td>
                <td>
                  <span className={`adms-stock-pill ${s.status === 'Active' ? 'ok' : 'low'}`}>{s.status}</span>
                </td>
                <td>
                  <div className="adms-icon-acts">
                    <button
                      type="button"
                      className="adms-act view"
                      aria-label="View staff"
                      onClick={() =>
                        setViewing({
                          'Staff ID': s.id,
                          Name: s.name,
                          Role: s.role,
                          Department: s.dept,
                          Contact: s.contact,
                          Joined: s.joined,
                          Status: s.status,
                          Permissions: (s.permissions || []).join(', '),
                        })
                      }
                    >
                      <Eye size={13} />
                    </button>
                    <button type="button" className="adms-act edit" aria-label="Edit staff" onClick={() => setShowForm(true)}>
                      <Pencil size={13} />
                    </button>
                    <button type="button" className="adms-act del" aria-label="Delete staff" onClick={() => onDeleteStaff(s.id)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="adms-mobile-cards adms-mobile-only">
        {filtered.map((s) => (
          <div key={s.id} className="adms-mcard">
            <div className="adms-mcard-top">
              <img src="/images/avatar-priya.jpg" alt={s.name} className="adms-mcard-avatar" />
              <div className="adms-mcard-id">
                <strong>{s.name}</strong>
                <span>{s.id} &bull; {s.dept}</span>
                <span>{s.contact}</span>
              </div>
              <StaffRoleBadge role={s.role} />
            </div>
            <div className="adms-mcard-foot">
              <span className={`adms-stock-pill ${s.status === 'Active' ? 'ok' : 'low'}`}>{s.status}</span>
              <div className="adms-icon-acts">
                <button
                  type="button"
                  className="adms-act view"
                  onClick={() =>
                    setViewing({
                      'Staff ID': s.id,
                      Name: s.name,
                      Role: s.role,
                      Department: s.dept,
                      Contact: s.contact,
                      Permissions: (s.permissions || []).join(', '),
                    })
                  }
                >
                  <Eye size={13} />
                </button>
                <button type="button" className="adms-act edit" onClick={() => setShowForm(true)}>
                  <Pencil size={13} />
                </button>
                <button type="button" className="adms-act del" onClick={() => onDeleteStaff(s.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <DetailModal title="Staff Member Details" data={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

/* ================= 9. Website Settings (image 48) ================= */
export function WebsiteSettingsAdmin({ settings, onSaveSettings, onPreviewSite }) {
  const [tab, setTab] = useState('Banner');
  const [draft, setDraft] = useState(settings);
  const [banners, setBanners] = useState([
    {
      id: 'b1',
      title: 'Fresh & Organic Products',
      subtitle: 'Direct from farmers to your home.',
      link: '/shop',
      active: true,
      img: settings.heroImage || '/images/hero-bg.png',
    },
    {
      id: 'b2',
      title: 'Organic Catering Services',
      subtitle: 'Pure & traditional buffets for all occasions.',
      link: '/catering',
      active: true,
      img: '/images/catering-bg.png',
    },
    {
      id: 'b3',
      title: 'Special Farm Offers',
      subtitle: 'Up to 30% OFF on fresh organic groceries.',
      link: '/offers',
      active: true,
      img: '/images/cat-groceries.jpg',
    },
  ]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState(null);
  const [bTitle, setBTitle] = useState('');
  const [bSub, setBSub] = useState('');
  const [bLink, setBLink] = useState('/shop');
  const [bImg, setBImg] = useState('/images/hero-bg.png');
  const [viewingBanner, setViewingBanner] = useState(null);

  const safeIdx = banners.length ? slideIdx % banners.length : 0;
  const activeSlide = banners[safeIdx] || banners[0];

  const handlePrevSlide = () => {
    if (!banners.length) return;
    setSlideIdx((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNextSlide = () => {
    if (!banners.length) return;
    setSlideIdx((prev) => (prev + 1) % banners.length);
  };

  const handleFile = (e, key) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => typeof r.result === 'string' && setDraft((d) => ({ ...d, [key]: r.result }));
    r.readAsDataURL(f);
  };

  const handleBannerImg = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => typeof r.result === 'string' && setBImg(r.result);
    r.readAsDataURL(f);
  };

  const handleSaveBanner = (e) => {
    e.preventDefault();
    if (!bTitle.trim()) return;
    if (editingBannerId) {
      setBanners((prev) =>
        prev.map((b) =>
          b.id === editingBannerId
            ? { ...b, title: bTitle.trim(), subtitle: bSub.trim() || b.subtitle, link: bLink.trim() || '/shop', img: bImg || b.img }
            : b
        )
      );
      setEditingBannerId(null);
    } else {
      setBanners((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          title: bTitle.trim(),
          subtitle: bSub.trim() || '100% Pure & Organic',
          link: bLink.trim() || '/shop',
          active: true,
          img: bImg || '/images/hero-bg.png',
        },
      ]);
    }
    setBTitle('');
    setBSub('');
    setBLink('/shop');
    setBImg('/images/hero-bg.png');
    setShowAddBanner(false);
  };

  return (
    <div className="adms-wrap">
      <HeroBanner title="Website Settings" subtitle="Manage your website content, appearance and policies." />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {['Banner', 'Footer', 'Social Media', 'Policies', 'General Settings'].map((t) => (
            <button key={t} type="button" className={`adms-seg-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <button type="button" className="adms-green-btn" onClick={onPreviewSite}>
          <Globe size={14} /> Preview Website
        </button>
      </div>

      <div className="adms-ws-grid">
        <div className="adm-panel-card">
          {tab === 'Banner' && (
            <div className="adm-stack">
              <div className="adm-panel-head">
                <span>Banner Management ({banners.length})</span>
                <button
                  type="button"
                  className="adms-green-btn"
                  style={{ color: '#fff' }}
                  onClick={() => {
                    setEditingBannerId(null);
                    setBTitle('');
                    setBSub('');
                    setBLink('/shop');
                    setBImg('/images/hero-bg.png');
                    setShowAddBanner((v) => !v);
                  }}
                >
                  <Plus size={14} /> Add Banner
                </button>
              </div>

              {/* 3 Hero Section Pics Carousel with Left / Right Side Arrow Buttons */}
              {activeSlide && (
                <div className="adms-hero-slider">
                  <div className="adms-banner-preview-box">
                    <img src={activeSlide.img} alt={activeSlide.title} />
                    <div className="adms-bp-overlay">
                      <span className="adms-slide-badge">Slide {safeIdx + 1} of {banners.length}</span>
                      <strong>{activeSlide.title}</strong>
                      <span>{activeSlide.subtitle}</span>
                    </div>
                    <button
                      type="button"
                      className="adms-slide-arrow left"
                      onClick={handlePrevSlide}
                      aria-label="Previous hero banner"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="adms-slide-arrow right"
                      onClick={handleNextSlide}
                      aria-label="Next hero banner"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                  <div className="adms-slide-dots">
                    {banners.map((b, i) => (
                      <button
                        key={b.id}
                        type="button"
                        className={`adms-slide-dot ${i === safeIdx ? 'active' : ''}`}
                        onClick={() => setSlideIdx(i)}
                        aria-label={`Show slide ${i + 1}: ${b.title}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {showAddBanner && (
                <form className="adm-crud-form" onSubmit={handleSaveBanner}>
                  <input required value={bTitle} onChange={(e) => setBTitle(e.target.value)} placeholder="Banner Title..." className="addr-input" />
                  <input value={bSub} onChange={(e) => setBSub(e.target.value)} placeholder="Banner Subtitle..." className="addr-input" />
                  <input value={bLink} onChange={(e) => setBLink(e.target.value)} placeholder="Link (/shop)" className="addr-input" />
                  <label className="adm-upload-btn">
                    <Upload size={14} /> Upload Pic
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleBannerImg} />
                  </label>
                  <button type="submit" className="adms-green-btn">
                    {editingBannerId ? 'Update Banner' : 'Save Banner'}
                  </button>
                </form>
              )}

              <div className="adms-card-list">
                {banners.map((b, idx) => (
                  <div key={b.id} className="adms-row-card">
                    <img src={b.img} alt={b.title} className="adms-row-thumb" />
                    <div className="adms-row-main">
                      <strong>#{idx + 1} &bull; {b.title}</strong>
                      <span>{b.link} &bull; {b.subtitle}</span>
                    </div>
                    <StatusSwitch
                      active={b.active}
                      onToggle={() => setBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)))}
                    />
                    <div className="adms-icon-acts">
                      <button
                        type="button"
                        className="adms-act view"
                        aria-label="Preview banner"
                        onClick={() => {
                          setSlideIdx(idx);
                          setViewingBanner({
                            Title: b.title,
                            Subtitle: b.subtitle,
                            Link: b.link,
                            Status: b.active ? 'Active' : 'Inactive',
                          });
                        }}
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        className="adms-act edit"
                        aria-label="Edit banner"
                        onClick={() => {
                          setEditingBannerId(b.id);
                          setBTitle(b.title);
                          setBSub(b.subtitle || '');
                          setBLink(b.link);
                          setBImg(b.img);
                          setShowAddBanner(true);
                        }}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="adms-act del"
                        aria-label="Delete banner"
                        onClick={() => setBanners((prev) => prev.filter((x) => x.id !== b.id))}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="adm-modal-form">
                <label className="adm-upload-btn" style={{ alignSelf: 'flex-start' }}>
                  <Upload size={14} /> Update Hero Banner Image
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFile(e, 'heroImage')} />
                </label>
                <input value={draft.heroTitleGreen} onChange={(e) => setDraft({ ...draft, heroTitleGreen: e.target.value })} placeholder="Banner Heading Line 1" className="addr-input" />
                <input value={draft.heroTitleBrown} onChange={(e) => setDraft({ ...draft, heroTitleBrown: e.target.value })} placeholder="Banner Heading Line 2" className="addr-input" />
                <input value={draft.announcementText || ''} onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })} placeholder="Header Scrolling Advertisement Text" className="addr-input" />
              </div>
            </div>
          )}

          {tab === 'Footer' && (
            <div className="adm-modal-form">
              <div className="adm-panel-head"><span>Footer Address &amp; Email</span></div>
              <label className="adm-modal-lbl">
                <span>Footer Address</span>
                <input value={draft.footerAddress} onChange={(e) => setDraft({ ...draft, footerAddress: e.target.value })} className="addr-input" />
              </label>
              <label className="adm-modal-lbl">
                <span>Support Email</span>
                <input type="email" value={draft.supportEmail} onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })} className="addr-input" />
              </label>
            </div>
          )}

          {tab === 'Social Media' && (
            <div className="adm-modal-form">
              <div className="adm-panel-head"><span>Social Media Links</span></div>
              <input value={draft.instagram} onChange={(e) => setDraft({ ...draft, instagram: e.target.value })} placeholder="Instagram URL" className="addr-input" />
              <input value={draft.facebook} onChange={(e) => setDraft({ ...draft, facebook: e.target.value })} placeholder="Facebook URL" className="addr-input" />
              <input value={draft.youtube} onChange={(e) => setDraft({ ...draft, youtube: e.target.value })} placeholder="YouTube URL" className="addr-input" />
            </div>
          )}

          {tab === 'Policies' && (
            <div className="adm-modal-form">
              <div className="adm-panel-head"><span>Privacy, Terms &amp; Refund Policies</span></div>
              <label className="adm-modal-lbl">
                <span>Privacy Policy</span>
                <textarea rows={3} value={draft.privacyPolicy} onChange={(e) => setDraft({ ...draft, privacyPolicy: e.target.value })} className="addr-input" />
              </label>
              <label className="adm-modal-lbl">
                <span>Terms &amp; Conditions</span>
                <textarea rows={3} value={draft.termsConditions} onChange={(e) => setDraft({ ...draft, termsConditions: e.target.value })} className="addr-input" />
              </label>
              <label className="adm-modal-lbl">
                <span>Refund &amp; Return Policy</span>
                <textarea rows={3} value={draft.refundPolicy} onChange={(e) => setDraft({ ...draft, refundPolicy: e.target.value })} className="addr-input" />
              </label>
            </div>
          )}

          {tab === 'General Settings' && (
            <div className="adm-modal-form">
              <div className="adm-panel-head"><span>Logo &amp; General Store Settings</span></div>
              <div className="adm-modal-img-row">
                <img src={draft.logo || '/images/logo-clean.png'} alt="Logo" className="adm-modal-preview" />
                <label className="adm-upload-btn">
                  <Upload size={14} /> Update Logo
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFile(e, 'logo')} />
                </label>
              </div>
              <div className="adm-sub">Store: {BUSINESS_INFO.name} &bull; {BUSINESS_INFO.hours}</div>
            </div>
          )}

          <button type="button" className="adms-green-btn" style={{ marginTop: 12 }} onClick={() => onSaveSettings(draft)}>
            Save Website Settings
          </button>
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head"><span>Quick Links</span></div>
          <div className="adm-qa-list">
            <button type="button" className="adm-qa-btn" onClick={() => setTab('Footer')}><span>Footer Settings</span></button>
            <button type="button" className="adm-qa-btn" onClick={() => setTab('Social Media')}><span>Social Media Icons</span></button>
            <button type="button" className="adm-qa-btn" onClick={() => setTab('Policies')}><span>Privacy Policy</span></button>
            <button type="button" className="adm-qa-btn" onClick={() => setTab('Policies')}><span>Terms &amp; Conditions</span></button>
            <button type="button" className="adm-qa-btn" onClick={() => setTab('Policies')}><span>Refund Policy</span></button>
          </div>
        </div>
      </div>
      <DetailModal title="Banner Details" data={viewingBanner} onClose={() => setViewingBanner(null)} />
    </div>
  );
}


/* ================= 10. Orders Management (Orders Page) ================= */
const DEFAULT_ADMIN_ORDERS = [
  {
    id: 'ORD-10456',
    customer: 'Priya Reddy',
    initials: 'PR',
    avatarBg: '#f3d6d6',
    avatarColor: '#a83232',
    phone: '+91 98765 43210',
    items: ['/images/prod-brown-rice.jpg', '/images/prod-toor-dal.jpg', '/images/prod-desi-ghee.jpg'],
    extraCount: 3,
    amount: 1250,
    payment: 'UPI',
    location: 'Hyderabad',
    date: '26 Dec 2026, 11:42 AM',
    status: 'Pending',
  },
  {
    id: 'ORD-10455',
    customer: 'Rahul Kumar',
    initials: 'RK',
    avatarBg: '#cdeeed',
    avatarColor: '#166e6b',
    phone: '+91 91234 56789',
    items: ['/images/prod-mixed-nuts.jpg', '/images/prod-brown-rice.jpg', '/images/cat-snacks.jpg'],
    extraCount: 2,
    amount: 850,
    payment: 'Credit Card',
    location: 'Secunderabad',
    date: '26 Dec 2026, 10:28 AM',
    status: 'Processing',
  },
  {
    id: 'ORD-10454',
    customer: 'Sneha Varma',
    initials: 'SV',
    avatarBg: '#e4d8f8',
    avatarColor: '#6b3fa0',
    phone: '+91 99887 66554',
    items: ['/images/prod-desi-ghee.jpg', '/images/prod-toor-dal.jpg', '/images/cat-groceries.jpg'],
    extraCount: 4,
    amount: 2430,
    payment: 'Net Banking',
    location: 'Gachibowli',
    date: '26 Dec 2026, 09:56 AM',
    status: 'Out for Delivery',
  },
  {
    id: 'ORD-10453',
    customer: 'Arjun Sai',
    initials: 'AS',
    avatarBg: '#fde4c8',
    avatarColor: '#a65d08',
    phone: '+91 98765 12345',
    items: ['/images/prod-brown-rice.jpg', '/images/prod-mixed-nuts.jpg', '/images/prod-toor-dal.jpg'],
    extraCount: 3,
    amount: 680,
    payment: 'Wallet',
    location: 'Kukatpally',
    date: '25 Dec 2026, 08:14 PM',
    status: 'Delivered',
  },
  {
    id: 'ORD-10452',
    customer: 'Megha Reddy',
    initials: 'MR',
    avatarBg: '#f9d6df',
    avatarColor: '#a82c50',
    phone: '+91 91230 44556',
    items: ['/images/cat-snacks.jpg', '/images/prod-desi-ghee.jpg', '/images/prod-brown-rice.jpg'],
    extraCount: 5,
    amount: 1999,
    payment: 'UPI',
    location: 'Madhapur',
    date: '25 Dec 2026, 06:47 PM',
    status: 'Cancelled',
  },
];

function OrderStatusBadge({ status }) {
  const s = (status || 'Pending').toLowerCase();
  if (s === 'delivered') {
    return <span className="adms-ord-pill delivered"><CheckCircle2 size={12} /> Delivered</span>;
  }
  if (s === 'out for delivery') {
    return <span className="adms-ord-pill shipping"><Truck size={12} /> Out for Delivery</span>;
  }
  if (s === 'processing' || s === 'packed') {
    return <span className="adms-ord-pill processing"><Package size={12} /> {status}</span>;
  }
  if (s === 'cancelled') {
    return <span className="adms-ord-pill cancelled"><XCircle size={12} /> Cancelled</span>;
  }
  return <span className="adms-ord-pill pending"><Clock size={12} /> {status}</span>;
}

export function OrdersAdmin({ orders = [], onUpdateOrderStatus, onDeleteOrder, onShipOrder }) {
  const [tab, setTab] = useState('All Orders');
  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('All Dates');
  const [payFilter, setPayFilter] = useState('All Payment Methods');
  const [locFilter, setLocFilter] = useState('All Locations');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [viewing, setViewing] = useState(null);

  const normalized = orders.map((o) => {
    const cust = o.customer || 'Customer';
    const initials = cust
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'OB';
    const numericAmount =
      typeof o.amount === 'number'
        ? o.amount
        : Number(String(o.total || '0').replace(/[^0-9.]/g, '')) || 0;
    const itemThumbs =
      Array.isArray(o.items) && o.items.length
        ? o.items.map((it) => (typeof it === 'string' ? it : it.image || '/images/prod-brown-rice.jpg'))
        : [o.mainImage || '/images/prod-brown-rice.jpg', ...(o.thumbs || [])];
    return {
      ...o,
      customer: cust,
      initials,
      avatarBg: o.avatarBg || '#e2f3d8',
      avatarColor: o.avatarColor || '#255810',
      phone: o.phone || '+91 8179993229',
      itemThumbs: itemThumbs.slice(0, 3),
      extraCount: Math.max(0, itemThumbs.length - 3),
      amount: numericAmount,
      payment: o.payment || 'Razorpay',
      location: o.location || 'Hyderabad',
      date: o.date || 'Just now',
      status: o.status || 'Processing',
    };
  });

  const filtered = normalized.filter((o) => {
    const tabMatch = tab === 'All Orders' || o.status === tab;
    const qMatch =
      o.id.toLowerCase().includes(query.toLowerCase()) ||
      o.customer.toLowerCase().includes(query.toLowerCase()) ||
      o.phone.toLowerCase().includes(query.toLowerCase());
    const pMatch = payFilter === 'All Payment Methods' || o.payment === payFilter;
    const lMatch = locFilter === 'All Locations' || o.location.toLowerCase().includes(locFilter.toLowerCase());
    const sMatch = statusFilter === 'All Status' || o.status === statusFilter;
    return tabMatch && qMatch && pMatch && lMatch && sMatch;
  });

  const handleExport = () => {
    exportRowsToCsv(
      'organic-bandi-orders.csv',
      ['Order ID', 'Customer', 'Phone', 'Amount', 'Payment', 'Location', 'Order Date', 'Status', 'Shiprocket ID'],
      filtered.map((o) => [
        o.id,
        o.customer,
        o.phone,
        `₹${o.amount.toLocaleString('en-IN')}.00`,
        o.payment,
        o.location,
        o.date,
        o.status,
        o.shiprocketId || 'Not shipped',
      ])
    );
  };

  return (
    <div className="adms-wrap">
      <HeroBanner
        title="Orders Management"
        subtitle="Track, manage, ship with Shiprocket, and process live customer orders."
      />

      <div className="adms-kpi6">
        {[
          { label: 'Total Orders', value: normalized.length, tint: 'green', icon: ShoppingCart },
          { label: 'Pending', value: normalized.filter((o) => o.status === 'Pending').length, tint: 'purple', icon: Clock },
          { label: 'Processing', value: normalized.filter((o) => o.status === 'Processing' || o.status === 'Packed').length, tint: 'amber', icon: Package },
          { label: 'Out for Delivery', value: normalized.filter((o) => o.status === 'Out for Delivery').length, tint: 'blue', icon: Truck },
          { label: 'Delivered', value: normalized.filter((o) => o.status === 'Delivered').length, tint: 'mint', icon: CheckCircle2 },
          { label: 'Cancelled', value: normalized.filter((o) => o.status === 'Cancelled').length, tint: 'rose', icon: XCircle },
        ].map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={idx} className={`adms-kpi-tile ${k.tint}`}>
              <div className={`adms-kpi-circle ${k.tint}`}>
                <Icon size={18} />
              </div>
              <div>
                <div className="adms-kpi-num">{k.value}</div>
                <div className="adms-kpi-sub">{k.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {[
            { id: 'All Orders', icon: ShoppingCart },
            { id: 'Pending', icon: Clock },
            { id: 'Processing', icon: Package },
            { id: 'Packed', icon: Boxes },
            { id: 'Out for Delivery', icon: Truck },
            { id: 'Delivered', icon: CheckCircle2 },
            { id: 'Cancelled', icon: XCircle },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`adms-seg-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <Icon size={13} /> {t.id}
              </button>
            );
          })}
        </div>
      </div>

      <div className="adms-filter-row">
        <div className="adms-search-box" style={{ flex: 1, minWidth: 200 }}>
          <Search size={14} color="#7a8272" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by order ID, customer, mobile..."
          />
        </div>
        <FilterDropdown
          icon={Calendar}
          value={dateFilter}
          onChange={setDateFilter}
          options={['All Dates', 'Today', 'This Week', 'This Month']}
          ariaLabel="Filter order dates"
        />
        <FilterDropdown
          icon={IndianRupee}
          value={payFilter}
          onChange={setPayFilter}
          options={['All Payment Methods', 'UPI', 'Credit Card', 'Net Banking', 'Wallet', 'COD']}
          ariaLabel="Filter payment methods"
        />
        <FilterDropdown
          icon={MapPin}
          value={locFilter}
          onChange={setLocFilter}
          options={['All Locations', 'Hyderabad', 'Secunderabad', 'Gachibowli', 'Kukatpally', 'Madhapur']}
          ariaLabel="Filter locations"
        />
        <FilterDropdown
          icon={Filter}
          value={statusFilter}
          onChange={setStatusFilter}
          options={['All Status', 'Pending', 'Confirmed', 'Processing', 'Packed', 'Ready to Ship', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned', 'Refunded']}
          ariaLabel="Filter order status"
        />
        <button type="button" className="adms-outline-btn" onClick={handleExport}>
          <Download size={14} /> Export
        </button>
      </div>

      {/* Desktop Table */}
      <div className="adms-table-wrap adms-desktop-only">
        <table className="adms-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Order Amount</th>
              <th>Payment</th>
              <th>Location</th>
              <th>Order Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 24, color: '#6b7265' }}>
                  No orders yet. Live orders placed on the website will appear here automatically.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
              <tr key={o.id}>
                <td>
                  <strong>#{o.id}</strong>
                  {o.shiprocketId && (
                    <div style={{ fontSize: 10.5, color: '#2f6915', fontWeight: 700 }}>
                      SR: {o.shiprocketId}{o.awbCode ? ` • AWB: ${o.awbCode}` : ''}
                    </div>
                  )}
                </td>
                <td>
                  <div className="adms-tbl-prod">
                    <span
                      className="adms-cust-initials"
                      style={{ background: o.avatarBg, color: o.avatarColor }}
                    >
                      {o.initials}
                    </span>
                    <div>
                      <strong>{o.customer}</strong>
                      <span>{o.phone}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="adms-item-thumbs">
                    {o.itemThumbs.map((src, i) => (
                      <img key={i} src={src} alt="Item" />
                    ))}
                    {o.extraCount > 0 && <span className="adms-item-more">+{o.extraCount}</span>}
                  </div>
                </td>
                <td><strong>₹{o.amount.toLocaleString('en-IN')}.00</strong></td>
                <td><span className="adms-cat-pill">{o.payment}</span></td>
                <td>
                  <span style={{ fontSize: 12 }}>
                    <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                    {o.location}
                  </span>
                </td>
                <td style={{ fontSize: 11.5 }}>{o.date}</td>
                <td><OrderStatusBadge status={o.status} /></td>
                <td>
                  <div className="adms-icon-acts">
                    <button
                      type="button"
                      className="adms-act view"
                      aria-label="View order"
                      onClick={() =>
                        setViewing({
                          'Order ID': `#${o.id}`,
                          Customer: `${o.customer} (${o.phone})`,
                          Amount: `₹${o.amount.toLocaleString('en-IN')}.00`,
                          Payment: `${o.payment}${o.razorpayPaymentId ? ` (${o.razorpayPaymentId})` : ''}`,
                          Location: o.location,
                          Date: o.date,
                          Status: o.status,
                          Shiprocket: o.shiprocketId || 'Not created yet',
                        })
                      }
                    >
                      <Eye size={13} />
                    </button>
                    <button
                      type="button"
                      className="adms-act copy"
                      aria-label="Ship with Shiprocket"
                      title="Create Shiprocket Shipment"
                      onClick={() => onShipOrder?.(o)}
                    >
                      <Truck size={13} />
                    </button>
                    <select
                      className="adms-status-select"
                      aria-label={`Change status for order ${o.id}`}
                      value={o.status}
                      onChange={(e) => onUpdateOrderStatus?.(o.id, e.target.value)}
                    >
                      {['Pending', 'Confirmed', 'Processing', 'Packed', 'Ready to Ship', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned', 'Refunded'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="adms-act del"
                      aria-label="Delete order"
                      onClick={() => onDeleteOrder?.(o.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="adms-mobile-cards adms-mobile-only">
        {filtered.length === 0 ? (
          <div className="adms-mcard" style={{ textAlign: 'center', color: '#6b7265' }}>
            No orders yet. Live orders placed on the website will appear here automatically.
          </div>
        ) : (
          filtered.map((o) => (
          <div key={o.id} className="adms-mcard">
            <div className="adms-mcard-top">
              <span
                className="adms-cust-initials"
                style={{ background: o.avatarBg, color: o.avatarColor }}
              >
                {o.initials}
              </span>
              <div className="adms-mcard-id">
                <strong>#{o.id} &bull; {o.customer}</strong>
                <span>{o.phone}</span>
                <span><MapPin size={11} /> {o.location} &bull; {o.date}</span>
              </div>
              <OrderStatusBadge status={o.status} />
            </div>
            <div className="adms-mcard-stats">
              <div className="adms-item-thumbs">
                {o.itemThumbs.map((src, i) => (
                  <img key={i} src={src} alt="Item" />
                ))}
                {o.extraCount > 0 && <span className="adms-item-more">+{o.extraCount}</span>}
              </div>
              <span className="adms-mstat"><strong>₹{o.amount.toLocaleString('en-IN')}.00</strong></span>
              <span className="adms-cat-pill">{o.payment}</span>
            </div>
            <div className="adms-mcard-foot">
              <span style={{ fontSize: 11.5, color: '#6b7265' }}>
                {o.shiprocketId ? `Shiprocket: ${o.shiprocketId}` : 'Tap truck to ship'}
              </span>
              <div className="adms-icon-acts">
                <button
                  type="button"
                  className="adms-act view"
                  onClick={() =>
                    setViewing({
                      'Order ID': `#${o.id}`,
                      Customer: `${o.customer} (${o.phone})`,
                      Amount: `₹${o.amount.toLocaleString('en-IN')}.00`,
                      Payment: o.payment,
                      Location: o.location,
                      Date: o.date,
                      Status: o.status,
                      Shiprocket: o.shiprocketId || 'Not created yet',
                    })
                  }
                >
                  <Eye size={13} />
                </button>
                <button type="button" className="adms-act copy" onClick={() => onShipOrder?.(o)} aria-label="Ship with Shiprocket">
                  <Truck size={13} />
                </button>
                <select
                  className="adms-status-select"
                  aria-label={`Change status for order ${o.id}`}
                  value={o.status}
                  onChange={(e) => onUpdateOrderStatus?.(o.id, e.target.value)}
                >
                  {['Pending', 'Processing', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="adms-act del"
                  onClick={() => onDeleteOrder?.(o.id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
          ))
        )}
      </div>

      <DetailModal title="Order Details" data={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}
