import { useState } from 'react';
import {
  Check,
  MapPin,
  CalendarClock,
  ShoppingBasket,
  Tag,
  CreditCard,
  Banknote,
  Smartphone,
  FileText,
  ShoppingBag,
  Lock,
  Leaf,
  Home,
  Truck,
} from 'lucide-react';
import { AVAILABLE_COUPONS, DELIVERY_SLOTS } from '../data/mockData';

export default function CheckoutView({
  items,
  location,
  profileName,
  onChangeAddress,
  onPlaceOrder,
  onBack,
  onShowToast,
}) {
  const [slotIdx, setSlotIdx] = useState(0);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(AVAILABLE_COUPONS[0]);
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'cod' | 'card'

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryCharges = subtotal > 0 ? 30 : 0;
  const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
  const totalPayable = Math.max(0, subtotal + deliveryCharges - discount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = AVAILABLE_COUPONS.find((c) => c.code === code);
    if (found) {
      setAppliedCoupon(found);
      onShowToast(`Coupon ${found.code} applied! ₹${found.discount} OFF`);
    } else {
      setAppliedCoupon({ code, discount: 20, desc: 'Promo applied' });
      onShowToast(`Coupon ${code} applied! ₹20 OFF`);
    }
    setCouponInput('');
  };

  return (
    <div className="co-page">
      {/* Checkout Title & 3-Step Stepper */}
      <div className="co-header-block">
        <div className="co-title-row">
          <span className="co-line" />
          <Leaf size={18} fill="#3b7a1e" color="#3b7a1e" />
          <h1>Checkout</h1>
          <span className="co-line" />
        </div>

        <div className="co-stepper">
          <div className="co-step done">
            <div className="co-step-circle">
              <Check size={14} strokeWidth={3} />
            </div>
            <div className="co-step-title">Cart</div>
            <div className="co-step-sub">Completed</div>
          </div>

          <div className="co-step-bar active" />

          <div className="co-step current">
            <div className="co-step-circle">
              <span className="co-step-inner-dot" />
            </div>
            <div className="co-step-title">Checkout</div>
            <div className="co-step-sub">In Progress</div>
          </div>

          <div className="co-step-bar" />

          <div className="co-step">
            <div className="co-step-circle">3</div>
            <div className="co-step-title">Confirmation</div>
            <div className="co-step-sub">Upcoming</div>
          </div>
        </div>
      </div>

      {/* Delivery Address Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <MapPin size={17} color="#3b7a1e" /> Delivery Address
          </span>
          <Leaf size={16} fill="#5aa12a" color="#3b7a1e" />
        </div>
        <div className="co-addr-row">
          <div className="co-home-icon-box">
            <Home size={24} color="#8B4A1B" />
          </div>
          <div className="co-addr-info">
            <div className="co-addr-label">Home</div>
            <div className="co-addr-name">{profileName}</div>
            <div className="co-addr-text">{location}</div>
          </div>
          <button type="button" className="co-change-btn" onClick={onChangeAddress}>
            Change &gt;
          </button>
        </div>
      </div>

      {/* Delivery Slot Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <CalendarClock size={17} color="#3b7a1e" /> Delivery Slot
          </span>
          <Leaf size={16} fill="#5aa12a" color="#3b7a1e" />
        </div>
        <div className="co-slot-box">
          <div className="co-slot-left">
            <Truck size={20} color="#3b7a1e" />
            <span>{DELIVERY_SLOTS[slotIdx]}</span>
          </div>
          <button
            type="button"
            className="co-change-btn"
            onClick={() => setSlotIdx((i) => (i + 1) % DELIVERY_SLOTS.length)}
          >
            Change &gt;
          </button>
        </div>
      </div>

      {/* Order Summary Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <ShoppingBasket size={17} color="#3b7a1e" /> Order Summary
          </span>
          <Leaf size={16} fill="#5aa12a" color="#3b7a1e" />
        </div>

        <div className="co-items-list">
          {items.map((item) => (
            <div key={item.id} className="co-item-row">
              <img src={item.image} alt={item.name} className="co-item-img" />
              <div className="co-item-mid">
                <div className="co-item-name">{item.name}</div>
                <div className="co-item-qty">
                  {item.weight} x {item.qty}
                </div>
              </div>
              <div className="co-item-price">₹{item.price * item.qty}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Coupon Code Bar */}
      <div className="co-coupon-card">
        <Tag size={18} color="#3b7a1e" />
        <input
          type="text"
          value={couponInput}
          onChange={(e) => setCouponInput(e.target.value)}
          placeholder="Enter coupon code (e.g. FRESH50)"
          className="co-coupon-input"
        />
        <button type="button" className="co-apply-btn" onClick={handleApplyCoupon}>
          Apply
        </button>
      </div>

      {/* Payment Method Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <CreditCard size={17} color="#3b7a1e" /> Payment Method
          </span>
          <Leaf size={16} fill="#5aa12a" color="#3b7a1e" />
        </div>

        <div className="co-pay-list">
          <button
            type="button"
            className={`co-pay-option ${paymentMethod === 'upi' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('upi')}
          >
            <span className="co-radio">{paymentMethod === 'upi' && <span className="co-radio-dot" />}</span>
            <Smartphone size={20} color="#3b7a1e" />
            <div className="co-pay-text">
              <div className="co-pay-title">UPI</div>
              <div className="co-pay-sub">Pay using any UPI app</div>
            </div>
          </button>

          <button
            type="button"
            className={`co-pay-option ${paymentMethod === 'cod' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('cod')}
          >
            <span className="co-radio">{paymentMethod === 'cod' && <span className="co-radio-dot" />}</span>
            <Banknote size={20} color="#3b7a1e" />
            <div className="co-pay-text">
              <div className="co-pay-title">Cash on Delivery</div>
              <div className="co-pay-sub">Pay in cash at the time of delivery</div>
            </div>
          </button>

          <button
            type="button"
            className={`co-pay-option ${paymentMethod === 'card' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('card')}
          >
            <span className="co-radio">{paymentMethod === 'card' && <span className="co-radio-dot" />}</span>
            <CreditCard size={20} color="#5e3a16" />
            <div className="co-pay-text">
              <div className="co-pay-title">Card</div>
              <div className="co-pay-sub">Pay with Debit or Credit Card</div>
            </div>
          </button>
        </div>
      </div>

      {/* Bill Details Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <FileText size={17} color="#3b7a1e" /> Bill Details
          </span>
          <Leaf size={16} fill="#5aa12a" color="#3b7a1e" />
        </div>

        <div className="co-bill-rows">
          <div className="co-bill-row">
            <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="co-bill-row">
            <span>Delivery Charges</span>
            <span>₹{deliveryCharges}</span>
          </div>
          <div className="co-bill-row discount">
            <span>Discount ({appliedCoupon?.code || 'NONE'})</span>
            <span>-₹{discount}</span>
          </div>
          <div className="co-bill-total">
            <span>Total Payable</span>
            <span>₹{totalPayable}</span>
          </div>
        </div>
      </div>

      {/* Place Order Bottom Bar */}
      <div className="co-place-bar">
        <div className="co-place-row">
          <div className="co-final-price">₹{totalPayable}</div>
          <button
            type="button"
            className="co-place-btn"
            onClick={() => onPlaceOrder({ totalPayable, slot: DELIVERY_SLOTS[slotIdx], paymentMethod })}
          >
            <ShoppingBag size={18} /> Place Order
          </button>
        </div>
        <div className="co-secure-note">
          <Lock size={12} /> Secure checkout &bull;{' '}
          <button type="button" onClick={onBack} style={{ color: '#3b7a1e', fontWeight: 600 }}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
