import { useState } from 'react';
import { ArrowLeft, Check, Calendar, Clock, MapPin, Users, UtensilsCrossed, Lock, CheckCircle2 } from 'lucide-react';

export const DEFAULT_CATERING_MENU = [
  {
    id: 'cm-1',
    name: 'Traditional Organic Veg Sadhya',
    desc: '14-item banana leaf feast with organic rice, sambar, avial, payasam & A2 ghee',
    pricePerPlate: 320,
    image: '/images/cat-fresh-food.jpg',
  },
  {
    id: 'cm-2',
    name: 'Grand Organic Buffet Spread',
    desc: 'Live chafing buffet with millet pulao, paneer curry, dal tadka, rotis & 2 sweets',
    pricePerPlate: 420,
    image: '/images/catering-bg.png',
  },
  {
    id: 'cm-3',
    name: 'Organic Snacks & Millet High-Tea',
    desc: 'Crispy rice murukku, dry fruit laddoo, ragi malt & masala chai',
    pricePerPlate: 180,
    image: '/images/cat-snacks.jpg',
  },
  {
    id: 'cm-4',
    name: 'Puja & Family Feast Box',
    desc: 'Pure sattvic organic prasadam thali without onion/garlic, packed hygienically',
    pricePerPlate: 260,
    image: '/images/cat-catering.jpg',
  },
];

export default function CateringView({
  cateringMenu,
  onBookCatering,
  onBack,
  onShowToast,
}) {
  const menuItems = cateringMenu?.length ? cateringMenu : DEFAULT_CATERING_MENU;
  const [selectedIds, setSelectedIds] = useState([menuItems[0]?.id]);
  const [guests, setGuests] = useState(25);
  const [eventType, setEventType] = useState('Wedding / Reception');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('12:30 PM');
  const [venue, setVenue] = useState('');
  const [phone, setPhone] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  const toggleItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedMenus = menuItems.filter((m) => selectedIds.includes(m.id));
  const perPlateTotal = selectedMenus.reduce((s, m) => s + Number(m.pricePerPlate || 0), 0);
  const totalAmount = perPlateTotal * Math.max(10, Number(guests) || 10);
  const advanceAmount = Math.round(totalAmount * 0.3);

  const handleBook = (e) => {
    e.preventDefault();
    if (selectedMenus.length === 0) {
      onShowToast('Please select at least one catering menu item');
      return;
    }
    const bookingId = `CAT-${Math.floor(4100 + Math.random() * 900)}`;
    const payload = {
      id: bookingId,
      eventType,
      eventDate,
      eventTime,
      guests,
      venue,
      phone,
      menus: selectedMenus.map((m) => m.name),
      totalAmount,
      advanceAmount,
    };
    onBookCatering(payload);
    setBookedInfo(payload);
  };

  if (bookedInfo) {
    return (
      <div className="co-confirm-page">
        <div className="co-confirm-card">
          <CheckCircle2 size={54} color="#3b7a1e" style={{ margin: '0 auto 10px' }} />
          <h1>Catering Booked!</h1>
          <p className="co-confirm-id">Booking ID: #{bookedInfo.id}</p>
          <p className="co-confirm-desc">
            Your advance payment of <strong>₹{bookedInfo.advanceAmount}</strong> (30%) is confirmed.
          </p>
          <div className="co-confirm-details">
            <div><strong>Event:</strong> {bookedInfo.eventType} ({bookedInfo.guests} Guests)</div>
            <div><strong>Date &amp; Time:</strong> {bookedInfo.eventDate} at {bookedInfo.eventTime}</div>
            <div><strong>Venue:</strong> {bookedInfo.venue}</div>
            <div><strong>Selected Menu:</strong> {bookedInfo.menus.join(', ')}</div>
            <div><strong>Total Estimate:</strong> ₹{bookedInfo.totalAmount}</div>
          </div>
          <button type="button" className="add-cart-btn" style={{ marginTop: 14, padding: '10px 14px' }} onClick={onBack}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cat-book-page">
      <div className="subpage-top-bar">
        <button type="button" className="subpage-back-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>Organic Catering Menu</h1>
          <p className="sup-sub">Select menu items &amp; book your event with 30% advance</p>
        </div>
      </div>

      {/* Menu Selection List */}
      <div className="cat-menu-list">
        {menuItems.map((item) => {
          const isSel = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`cat-menu-card ${isSel ? 'selected' : ''}`}
              onClick={() => toggleItem(item.id)}
            >
              <img src={item.image} alt={item.name} className="cat-menu-img" />
              <div className="cat-menu-mid">
                <div className="cat-menu-name">{item.name}</div>
                <div className="cat-menu-desc">{item.desc}</div>
                <div className="cat-menu-price">₹{item.pricePerPlate} / plate</div>
              </div>
              <div className={`pd-multi-check ${isSel ? 'checked' : ''}`}>
                {isSel && <Check size={13} strokeWidth={3} color="#fff" />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Event Details & Advance Booking Form */}
      <form className="co-card" style={{ margin: '0 10px' }} onSubmit={handleBook}>
        <div className="co-card-head">
          <span className="co-card-title">
            <UtensilsCrossed size={16} color="#3b7a1e" /> Event Details &amp; Booking
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="addr-input"
          >
            <option>Wedding / Reception</option>
            <option>Birthday Party</option>
            <option>Corporate Event</option>
            <option>Family Function / Puja</option>
          </select>

          <div className="addr-two-col">
            <label className="adm-modal-lbl">
              <span><Calendar size={12} /> Event Date</span>
              <input
                required
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="addr-input"
              />
            </label>
            <label className="adm-modal-lbl">
              <span><Clock size={12} /> Event Time</span>
              <input
                required
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                placeholder="e.g. 12:30 PM"
                className="addr-input"
              />
            </label>
          </div>

          <div className="addr-two-col">
            <label className="adm-modal-lbl">
              <span><Users size={12} /> Guest Count</span>
              <input
                required
                type="number"
                min={10}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="addr-input"
              />
            </label>
            <label className="adm-modal-lbl">
              <span>Contact Phone</span>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="addr-input"
              />
            </label>
          </div>

          <label className="adm-modal-lbl">
            <span><MapPin size={12} /> Event Venue Address</span>
            <input
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Hall name, area, Hyderabad..."
              className="addr-input"
            />
          </label>

          <div className="co-bill-rows" style={{ marginTop: 4 }}>
            <div className="co-bill-row">
              <span>Selected Menus ({selectedMenus.length})</span>
              <span>₹{perPlateTotal} / plate</span>
            </div>
            <div className="co-bill-row">
              <span>Total Estimate ({guests} Guests)</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="co-bill-total">
              <span>Advance Payable Now (30%)</span>
              <span>₹{advanceAmount}</span>
            </div>
          </div>

          <button type="submit" className="co-place-btn" style={{ marginTop: 4 }}>
            <Lock size={16} /> Book Catering &amp; Pay Advance (₹{advanceAmount})
          </button>
        </div>
      </form>
    </div>
  );
}
