import { useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Headphones,
  MessageSquare,
  ChevronRight,
  XCircle,
  RotateCcw,
  PackageX,
  RefreshCw,
  Wallet,
  Truck,
  Info,
  MoreHorizontal,
  Ticket,
  FileText,
  Phone,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/mockData';

const ISSUES = [
  { id: 'Cancel Order', icon: XCircle },
  { id: 'Return Order', icon: RotateCcw },
  { id: 'Damaged Item', icon: PackageX },
  { id: 'Replace Item', icon: RefreshCw },
  { id: 'Refund Status', icon: Wallet },
  { id: 'Delivery Issue', icon: Truck },
  { id: 'Product Query', icon: Info },
  { id: 'Other Query', icon: MoreHorizontal },
];

export default function SupportView({ onBack, onOpenOrders, onShowToast }) {
  const [tickets, setTickets] = useState([
    { id: 'TKT-1042', subject: 'Delivery timing enquiry', status: 'Resolved' },
  ]);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');

  const handleRaiseTicket = (e) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    const newTkt = {
      id: `TKT-${Math.floor(1043 + Math.random() * 900)}`,
      subject: ticketSubject.trim(),
      status: 'Open',
    };
    setTickets((prev) => [newTkt, ...prev]);
    setTicketSubject('');
    setShowTicketForm(false);
    onShowToast(`Ticket ${newTkt.id} raised!`);
  };

  return (
    <div className="sup-page">
      <div className="subpage-top-bar">
        <button type="button" className="subpage-back-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>Support</h1>
          <p className="sup-sub">We&apos;re here to help you with your orders and queries.</p>
        </div>
      </div>

      {/* Query on Recent Orders */}
      <button type="button" className="sup-card" onClick={onOpenOrders}>
        <div className="sup-icon-circle amber">
          <ShoppingBag size={20} color="#d97706" />
        </div>
        <div className="sup-card-mid">
          <div className="sup-card-title">Query on Recent Orders</div>
          <div className="sup-card-sub">Select an order and get quick support</div>
        </div>
        <ChevronRight size={18} color="#5c6356" />
      </button>

      {/* Chat with Support */}
      <div className="sup-card">
        <div className="sup-icon-circle green">
          <Headphones size={20} color="#3b7a1e" />
        </div>
        <div className="sup-card-mid">
          <div className="sup-card-title">Chat with Support</div>
          <div className="sup-card-sub">Get real-time help for your queries</div>
        </div>
        <a
          href={BUSINESS_INFO.socials.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="sup-green-pill"
        >
          <MessageSquare size={14} /> Start Chat
        </a>
      </div>

      {/* Choose an Issue */}
      <div className="sup-section-title">Choose an Issue</div>
      <div className="sup-issue-grid">
        {ISSUES.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className="sup-issue-card"
              onClick={() => {
                setTicketSubject(item.id);
                setShowTicketForm(true);
              }}
            >
              <Icon size={22} color="#d97706" />
              <span>{item.id}</span>
            </button>
          );
        })}
      </div>

      {/* Raise a Ticket */}
      <button
        type="button"
        className="sup-card sup-purple-tint"
        onClick={() => setShowTicketForm((v) => !v)}
      >
        <div className="sup-icon-circle purple">
          <Ticket size={20} color="#7c3aed" />
        </div>
        <div className="sup-card-mid">
          <div className="sup-card-title">Raise a Ticket</div>
          <div className="sup-card-sub">Create a support ticket and track the status</div>
        </div>
        <ChevronRight size={18} color="#5c6356" />
      </button>

      {showTicketForm && (
        <form className="sup-ticket-form" onSubmit={handleRaiseTicket}>
          <input
            required
            value={ticketSubject}
            onChange={(e) => setTicketSubject(e.target.value)}
            placeholder="Describe your issue..."
            className="addr-input"
          />
          <button type="submit" className="add-cart-btn">
            Submit Ticket
          </button>
        </form>
      )}

      {/* My Tickets */}
      <div className="sup-card sup-blue-tint" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="sup-icon-circle blue">
            <FileText size={20} color="#0284c7" />
          </div>
          <div className="sup-card-mid">
            <div className="sup-card-title">My Tickets ({tickets.length})</div>
            <div className="sup-card-sub">View and track your raised tickets</div>
          </div>
        </div>
        <div className="sup-tickets-list">
          {tickets.map((t) => (
            <div key={t.id} className="sup-ticket-row">
              <span><strong>{t.id}</strong> &bull; {t.subject}</span>
              <span className="addr-default-badge">{t.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <div className="sup-card sup-green-tint">
        <div className="sup-icon-circle green">
          <Headphones size={20} color="#3b7a1e" />
        </div>
        <div className="sup-card-mid">
          <div className="sup-card-title">Contact Support</div>
          <div className="sup-card-sub">Talk to our support team directly</div>
        </div>
        <a
          href={`tel:${BUSINESS_INFO.phone.replace(/\s+/g, '')}`}
          className="sup-outline-pill"
        >
          <Phone size={13} /> Call Support
        </a>
      </div>
    </div>
  );
}
