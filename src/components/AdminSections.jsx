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
  UserCog,
  ShieldCheck,
  Upload,
  Globe,
  MessageSquare,
} from 'lucide-react';
import { ALL_CATEGORIES, BUSINESS_INFO } from '../data/mockData';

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

/* ================= 1. Categories Section (image 34 & 35) ================= */
export function CategoriesAdmin({ items, onOpenModal, onToggleActive, onEdit, onDelete }) {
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
          { label: 'Total Products', value: '60', tint: 'mint', icon: Boxes },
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
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="adms-select"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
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
export function ProductsAdmin({ items, onOpenModal, onToggleActive, onEdit, onDelete, onDuplicate }) {
  const [viewMode, setViewMode] = useState('list');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const filtered = items.filter((p) => {
    const qMatch = p.title.toLowerCase().includes(query.toLowerCase());
    const cMatch = catFilter === 'All' || (p.category || '').toLowerCase().includes(catFilter.toLowerCase());
    return qMatch && cMatch;
  });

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
          { label: 'Low Stock', value: '4', tint: 'amber', icon: Clock },
          { label: 'Out of Stock', value: '2', tint: 'rose', icon: AlertTriangle },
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
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="adms-select">
            <option value="All">All Categories</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.title.replace(/\n/g, ' ')}</option>
            ))}
          </select>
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
export function CustomersAdmin({ items, onOpenModal, onToggleActive, onEdit, onDelete }) {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = items.filter((c) => {
    const qMatch = c.title.toLowerCase().includes(query.toLowerCase());
    if (tab === 'Top') return qMatch && (c.type === 'Loyal' || c.type === 'Repeat');
    if (tab === 'Inactive') return qMatch && !c.active;
    return qMatch;
  });

  return (
    <div className="adms-wrap">
      <HeroBanner title="Customers" subtitle="Manage your store customers, view their details, orders and activity." />
      <KpiRow
        items={[
          { label: 'Total Customers', value: '2,485', tint: 'green', icon: Users },
          { label: 'New Customers (This Month)', value: '124', tint: 'purple', icon: Users },
          { label: 'Repeat Customers', value: '1,920', tint: 'amber', icon: ShoppingBag },
          { label: 'Loyal Customers', value: '368', tint: 'rose', icon: Star },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {['All', 'Top', 'Inactive'].map((t) => (
            <button
              key={t}
              type="button"
              className={`adms-seg-btn ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'All' ? 'All Customers' : t === 'Top' ? 'Top Customers' : 'Inactive'}
            </button>
          ))}
        </div>
        <div className="adms-tools-right">
          <div className="adms-search-box">
            <Search size={14} color="#7a8272" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers..." />
          </div>
          <button type="button" className="adms-green-btn" onClick={onOpenModal}>
            <Plus size={15} /> Add Customer
          </button>
        </div>
      </div>

      <div className="adms-table-wrap">
        <table className="adms-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact Details</th>
              <th>Orders &amp; Spent</th>
              <th>Type</th>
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
                <td><span style={{ fontSize: 12 }}>{c.phone || '+91 98765 43210'}<br />{c.email || 'customer@gmail.com'}</span></td>
                <td><strong>{c.orders || 12} Orders</strong><br /><span style={{ fontSize: 11.5 }}>{c.spent || '₹4,860'}</span></td>
                <td><span className="adms-cat-pill">{c.type || 'Loyal'}</span></td>
                <td><StatusSwitch active={c.active} onToggle={() => onToggleActive(c.id)} /></td>
                <td>
                  <div className="adms-icon-acts">
                    <button type="button" className="adms-act edit" onClick={() => onEdit(c)}><Pencil size={13} /></button>
                    <button type="button" className="adms-act del" onClick={() => onDelete(c.id)}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= 4. Payments & Transactions (image 40 & 41) ================= */
export function PaymentsAdmin({ items, onExportCsv }) {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = items.filter((t) => {
    const qMatch = t.title.toLowerCase().includes(query.toLowerCase()) || t.subtitle.toLowerCase().includes(query.toLowerCase());
    if (tab === 'Payments') return qMatch && t.status === 'Successful';
    if (tab === 'Refunds') return qMatch && t.status === 'Refunded';
    return qMatch;
  });

  return (
    <div className="adms-wrap">
      <HeroBanner title="Payments & Transactions" subtitle="Track all payments, transactions, refunds and settlements in one place." />
      <KpiRow
        items={[
          { label: 'Total Payments', value: '₹12,86,450', trend: '+18.5%', tint: 'green', icon: IndianRupee },
          { label: 'Successful Payments', value: '₹11,92,310', trend: '+17.8%', tint: 'purple', icon: CheckCircle2 },
          { label: 'Refunds', value: '₹42,500', trend: '-6.2%', down: true, tint: 'amber', icon: AlertTriangle },
          { label: 'Total Transactions', value: '1,248', tint: 'rose', icon: Clock },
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
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id}>
                <td><strong>{t.txnId || t.id}</strong></td>
                <td>{t.customer || t.title}</td>
                <td><strong>{t.amount || '₹1,250'}</strong></td>
                <td><span className="adms-cat-pill">{t.method || 'UPI'}</span></td>
                <td>
                  <span className={`adms-stock-pill ${t.status === 'Refunded' ? 'low' : 'ok'}`}>
                    {t.status || 'Successful'}
                  </span>
                </td>
                <td style={{ fontSize: 11.5 }}>{t.date || '26 Dec 2026, 11:42 AM'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= 5. Catering Management (image 42 & 43) ================= */
export function CateringAdmin({
  cateringMenu,
  bookings,
  onAddMenu,
  onEditMenu,
  onDeleteMenu,
}) {
  const [tab, setTab] = useState('orders');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [desc, setDesc] = useState('');
  const [editId, setEditId] = useState(null);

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

  return (
    <div className="adms-wrap">
      <HeroBanner
        title="Catering Management"
        subtitle="Manage catering requests, menus, events, and deliveries for bulk orders."
        img="/images/catering-bg.png"
      />
      <KpiRow
        items={[
          { label: 'Total Requests', value: 56 + bookings.length, tint: 'green', icon: UtensilsCrossed },
          { label: 'Confirmed Orders', value: '42', tint: 'purple', icon: CheckCircle2 },
          { label: 'In Progress', value: '8', tint: 'amber', icon: Clock },
          { label: 'Completed (This Month)', value: '6', tint: 'rose', icon: CheckCircle2 },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          <button type="button" className={`adms-seg-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
            Catering Orders
          </button>
          <button type="button" className={`adms-seg-btn ${tab === 'menu' ? 'active' : ''}`} onClick={() => setTab('menu')}>
            Menu &amp; Packages ({cateringMenu.length})
          </button>
        </div>
        <button type="button" className="adms-green-btn" onClick={() => setTab('menu')}>
          <Plus size={15} /> Create Menu Item
        </button>
      </div>

      {tab === 'orders' ? (
        <div className="adms-table-wrap">
          <table className="adms-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Event Type</th>
                <th>Date &amp; Time</th>
                <th>Guests</th>
                <th>Advance Paid</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td><strong>#{b.id}</strong></td>
                  <td><span className="adms-cat-pill">{b.eventType}</span></td>
                  <td>{b.eventDate} &bull; {b.eventTime}</td>
                  <td>{b.guests} Guests</td>
                  <td><strong>₹{b.advanceAmount}</strong></td>
                  <td><span className="adms-stock-pill ok">Confirmed</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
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
    </div>
  );
}

/* ================= 6. Customer Support (image 44 & 45) ================= */
export function SupportAdmin({ tickets, onResolveTicket, supportMessages, onSendChat }) {
  const [tab, setTab] = useState('All');
  const [answers, setAnswers] = useState({});
  const [chatText, setChatText] = useState('');

  const filtered = tickets.filter((t) => tab === 'All' || t.status === tab);

  return (
    <div className="adms-wrap">
      <HeroBanner title="Customer Support" subtitle="Manage customer queries, complaints, and service requests efficiently." />
      <KpiRow
        items={[
          { label: 'Total Tickets', value: tickets.length + 245, tint: 'green', icon: Headphones },
          { label: 'Resolved', value: tickets.filter((t) => t.status === 'Resolved').length + 205, trend: '82.9%', tint: 'purple', icon: CheckCircle2 },
          { label: 'In Progress', value: '28', tint: 'amber', icon: Clock },
          { label: 'Open', value: tickets.filter((t) => t.status === 'Open').length, tint: 'rose', icon: AlertTriangle },
        ]}
      />

      <div className="adms-toolbar">
        <div className="adms-seg-tabs">
          {['All', 'Open', 'Resolved', 'Live Chat'].map((t) => (
            <button key={t} type="button" className={`adms-seg-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'All' ? 'All Tickets' : t}
            </button>
          ))}
        </div>
      </div>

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
        <div className="adms-card-list">
          {filtered.map((t) => (
            <div key={t.id} className="adms-row-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong>{t.id} &bull; {t.subject}</strong>
                <span className={`adms-stock-pill ${t.status === 'Resolved' ? 'ok' : 'low'}`}>{t.status}</span>
              </div>
              {t.answer ? (
                <div style={{ fontSize: 12, color: '#3b7a1e', fontWeight: 600 }}>Admin Reply: {t.answer}</div>
              ) : (
                <div className="adm-inline-form" style={{ marginBottom: 0 }}>
                  <input
                    value={answers[t.id] || ''}
                    onChange={(e) => setAnswers((p) => ({ ...p, [t.id]: e.target.value }))}
                    placeholder="Type answer to resolve ticket..."
                    className="addr-input"
                  />
                  <button
                    type="button"
                    className="adms-green-btn"
                    onClick={() => onResolveTicket(t.id, (answers[t.id] || '').trim() || 'Resolved by Support Admin.')}
                  >
                    Resolve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= 7. Ratings & Reviews (image 46) ================= */
export function ReviewsAdmin({ reviews, onDeleteReview }) {
  const [tab, setTab] = useState('All');

  return (
    <div className="adms-wrap">
      <HeroBanner title="Ratings & Reviews" subtitle="Track customer ratings, reviews and feedback for your products and services." />
      <KpiRow
        items={[
          { label: 'Average Rating', value: '4.6 ★', trend: '+0.3', tint: 'green', icon: Star },
          { label: 'Total Reviews', value: reviews.length + 1244, tint: 'purple', icon: MessageSquare },
          { label: '5 ★ Ratings', value: '1,067', tint: 'amber', icon: Star },
          { label: 'Reviewed Customers', value: '981', tint: 'rose', icon: Users },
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
          {['All', 'Product Reviews', 'Service Reviews', 'Catering Reviews'].map((t) => (
            <button key={t} type="button" className={`adms-seg-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'All' ? 'All Reviews' : t}
            </button>
          ))}
        </div>
      </div>

      <div className="adms-card-list">
        {reviews.map((r) => (
          <div key={r.id} className="adms-row-card">
            <img src="/images/avatar-priya.jpg" alt={r.name} className="adms-row-thumb" style={{ borderRadius: '50%' }} />
            <div className="adms-row-main">
              <strong>{r.name} &bull; {'★'.repeat(r.rating)}</strong>
              <span>{r.comment}</span>
            </div>
            <span className="adms-stock-pill ok">Published</span>
            <button type="button" className="adms-act del" onClick={() => onDeleteReview(r.id)}>
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= 8. Staff Management /staff (image 47) ================= */
export function StaffAdmin({ staffList, onCreateStaff, onDeleteStaff }) {
  const [tab, setTab] = useState('All');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState('Store Manager');
  const [dept, setDept] = useState('Operations');
  const [perms, setPerms] = useState(['Manage Products', 'Manage Orders']);

  const ALL_PERMS = ['Manage Products', 'Manage Orders', 'View Analytics', 'Customer Support', 'Website Settings'];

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
    });
    setName('');
    setContact('');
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
          {['All', 'Active', 'Roles & Permissions'].map((t) => (
            <button key={t} type="button" className={`adms-seg-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'All' ? 'All Staff' : t}
            </button>
          ))}
        </div>
      </div>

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
          <Plus size={14} /> Add Staff
        </button>
      </form>

      <div className="adms-table-wrap">
        <table className="adms-table">
          <thead>
            <tr>
              <th>Staff ID</th>
              <th>Staff Member</th>
              <th>Role</th>
              <th>Department</th>
              <th>Permissions</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {staffList.map((s) => (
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
                <td><span className="adms-cat-pill">{s.role}</span></td>
                <td>{s.dept || 'Operations'}</td>
                <td>
                  <div className="adm-perm-tags">
                    {(s.permissions || []).map((p) => (
                      <span key={p} className="adm-perm-pill">{p}</span>
                    ))}
                  </div>
                </td>
                <td>
                  <button type="button" className="adms-act del" onClick={() => onDeleteStaff(s.id)}>
                    <Trash2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= 9. Website Settings (image 48) ================= */
export function WebsiteSettingsAdmin({ settings, onSaveSettings, onPreviewSite }) {
  const [tab, setTab] = useState('Banner');
  const [draft, setDraft] = useState(settings);
  const [banners, setBanners] = useState([
    { id: 'b1', title: 'Fresh & Organic Products', link: '/shop', active: true, img: '/images/hero-bg.png' },
    { id: 'b2', title: 'Catering Services', link: '/catering', active: true, img: '/images/catering-bg.png' },
    { id: 'b3', title: 'Special Offers', link: '/offers', active: true, img: '/images/cat-groceries.jpg' },
  ]);

  const handleFile = (e, key) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => typeof r.result === 'string' && setDraft((d) => ({ ...d, [key]: r.result }));
    r.readAsDataURL(f);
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
              <div className="adm-panel-head"><span>Banner Management</span></div>
              <div className="adms-banner-preview-box">
                <img src={draft.heroImage || '/images/hero-bg.png'} alt="Hero Banner" />
                <div className="adms-bp-overlay">
                  <strong>{draft.heroTitleGreen}</strong>
                  <span>{draft.heroTitleBrown}</span>
                </div>
              </div>
              <div className="adms-card-list">
                {banners.map((b) => (
                  <div key={b.id} className="adms-row-card">
                    <img src={b.img} alt={b.title} className="adms-row-thumb" />
                    <div className="adms-row-main">
                      <strong>{b.title}</strong>
                      <span>{b.link}</span>
                    </div>
                    <StatusSwitch
                      active={b.active}
                      onToggle={() => setBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)))}
                    />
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
    </div>
  );
}
