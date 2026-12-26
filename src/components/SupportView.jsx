import { useEffect, useRef, useState } from 'react';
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
  Send,
  CheckCheck,
} from 'lucide-react';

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

const QUICK_REPLIES = [
  'Track my order',
  'Delivery timing',
  'Product freshness',
  'Refund status',
];

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    sender: 'admin',
    text: 'Namaste! Welcome to Organic Bandi Support. How can we help you today?',
    time: '02:15 PM',
  },
];

function getAdminReply(text) {
  const lower = text.toLowerCase();
  if (lower.includes('order') || lower.includes('track')) {
    return 'Your order #OB12455 is currently Shipped and will arrive today between 6 PM – 9 PM. You can also view live updates in My Orders.';
  }
  if (lower.includes('refund') || lower.includes('return') || lower.includes('cancel')) {
    return 'We have noted your request! Refunds are processed within 3–5 business days to your original payment method. Could you share your Order ID?';
  }
  if (lower.includes('delivery') || lower.includes('timing')) {
    return 'Standard delivery in Hyderabad takes 2–3 days (same-day slots available before 5 PM). Tellapur & nearby areas get priority morning delivery.';
  }
  return 'Thank you for messaging Organic Bandi Admin! Our support executive is reviewing your query and will assist you right here.';
}

export default function SupportView({ tickets, onRaiseTicket, onBack, onOpenOrders, onShowToast }) {
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('organic_bandi_support_chat');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && parsed.length > 0 ? parsed : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatOpen, messages]);

  const persistMessages = (next) => {
    setMessages(next);
    try {
      localStorage.setItem('organic_bandi_support_chat', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSendMessage = (rawText) => {
    const text = (rawText ?? chatInput).trim();
    if (!text) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sender = adminMode ? 'admin' : 'user';
    const newMsg = { id: `${sender}-${Date.now()}`, sender, text, time: nowTime };
    const updated = [...messages, newMsg];
    persistMessages(updated);
    if (rawText === undefined) setChatInput('');

    if (!adminMode) {
      setTimeout(() => {
        const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const adminMsg = {
          id: `a-${Date.now()}`,
          sender: 'admin',
          text: getAdminReply(text),
          time: replyTime,
        };
        persistMessages([...updated, adminMsg]);
      }, 650);
    }
  };

  const handleRaiseTicket = (e) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    const newId = onRaiseTicket(ticketSubject.trim());
    setTicketSubject('');
    setShowTicketForm(false);
    onShowToast(`Ticket ${newId} raised!`);
  };

  if (chatOpen) {
    return (
      <div className="sup-chat-page">
        {/* WhatsApp-style Internal Chat Header */}
        <div className="sup-chat-header">
          <button
            type="button"
            className="sup-chat-back"
            onClick={() => setChatOpen(false)}
            aria-label="Back to Support"
          >
            <ArrowLeft size={20} color="#ffffff" />
          </button>
          <img
            src="/images/logo-clean.png"
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Organic Bandi Admin"
            className="sup-chat-avatar"
          />
          <div className="sup-chat-head-info" style={{ flex: 1 }}>
            <div className="sup-chat-name">
              {adminMode ? 'Admin Panel — Customer Chat' : 'Organic Bandi Admin'}
            </div>
            <div className="sup-chat-status">
              {adminMode ? 'Replying as Admin' : 'Online • Support Chat'}
            </div>
          </div>
          <button
            type="button"
            className="sup-admin-mode-btn"
            onClick={() => setAdminMode((v) => !v)}
          >
            {adminMode ? 'Customer' : 'Admin Panel'}
          </button>
        </div>

        {/* Chat Messages Area */}
        <div className="sup-chat-body">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`sup-bubble-row ${msg.sender === 'user' ? 'user' : 'admin'}`}
            >
              <div className={`sup-bubble ${msg.sender}`}>
                <div className="sup-bubble-text">{msg.text}</div>
                <div className="sup-bubble-meta">
                  <span>{msg.time}</span>
                  {msg.sender === 'user' && <CheckCheck size={13} color="#673b11" />}
                </div>
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Reply Chips */}
        <div className="sup-quick-chips">
          {QUICK_REPLIES.map((qr) => (
            <button
              key={qr}
              type="button"
              className="sup-chip-btn"
              onClick={() => handleSendMessage(qr)}
            >
              {qr}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <form
          className="sup-chat-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={adminMode ? 'Reply as Admin to customer...' : 'Type a message to Admin...'}
            className="sup-chat-input"
          />
          <button type="submit" className="sup-chat-send-btn" aria-label="Send message">
            <Send size={17} color="#ffffff" />
          </button>
        </form>
      </div>
    );
  }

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
        <div className="sup-icon-circle brown">
          <ShoppingBag size={20} color="#673b11" />
        </div>
        <div className="sup-card-mid">
          <div className="sup-card-title">Query on Recent Orders</div>
          <div className="sup-card-sub">Select an order and get quick support</div>
        </div>
        <ChevronRight size={18} color="#673b11" />
      </button>

      {/* Chat with Support (Opens Internal Chat with Admin) */}
      <div className="sup-card">
        <div className="sup-icon-circle brown">
          <Headphones size={20} color="#673b11" />
        </div>
        <div className="sup-card-mid">
          <div className="sup-card-title">Chat with Support</div>
          <div className="sup-card-sub">Get real-time help for your queries</div>
        </div>
        <button
          type="button"
          className="sup-brown-pill"
          onClick={() => setChatOpen(true)}
        >
          <MessageSquare size={14} /> Start Chat
        </button>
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
              <Icon size={22} color="#673b11" />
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
        <ChevronRight size={18} color="#673b11" />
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
            <div key={t.id} className="sup-ticket-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 3 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><strong>{t.id}</strong> &bull; {t.subject}</span>
                <span className="sup-ticket-badge">{t.status}</span>
              </div>
              {t.answer && (
                <div style={{ fontSize: 11, color: '#3b7a1e', fontWeight: 600 }}>
                  Admin Reply: {t.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
