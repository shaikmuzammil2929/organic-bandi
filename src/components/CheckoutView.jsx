import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  MapPin,
  Tag,
  CreditCard,
  FileText,
  Lock,
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  PlusCircle,
  Truck,
  Pencil,
  CheckCircle2,
  Smartphone,
  BadgePercent,
} from 'lucide-react';
import { AVAILABLE_COUPONS } from '../data/mockData';

const UPI_APPS = [
  { id: 'cod', name: 'Cash on Delivery (COD)' },
  { id: 'razorpay', name: 'Razorpay (UPI / Card / NetBanking)' },
  { id: 'gpay', name: 'Google Pay (UPI)' },
  { id: 'phonepe', name: 'PhonePe (UPI)' },
  { id: 'upi-id', name: 'Enter UPI ID (BHIM / Any App)' },
];

export default function CheckoutView({
  items,
  addresses,
  selectedAddressId,
  coupons = [],
  onSelectAddress,
  onUpdateQty,
  onRemoveItem,
  onAddMoreItems,
  onManageAddresses,
  onPlaceOrder,
  onBack,
  onViewOrders,
  onShowToast,
}) {
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [selectedUpi, setSelectedUpi] = useState('cod');
  const [upiId, setUpiId] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [placing, setPlacing] = useState(false);

  const activeCoupons = (coupons.length ? coupons : AVAILABLE_COUPONS)
    .filter((c) => c.active !== false)
    .map((c) => ({
      ...c,
      code: String(c.code || '').trim().toUpperCase(),
      discountType: c.discountType || 'Flat ₹',
      discountValue: Number(c.discountValue ?? c.discount ?? 0),
      minOrder: Number(c.minOrder ?? 0),
    }));

  const computeCouponDiscount = (coupon, orderSubtotal) => {
    if (!coupon || orderSubtotal <= 0) return 0;
    const minReq = Number(coupon.minOrder || 0);
    if (orderSubtotal < minReq) return 0;
    const val = Number(coupon.discountValue ?? coupon.discount ?? 0);
    const raw = coupon.discountType === 'Percentage %' ? Math.round((orderSubtotal * val) / 100) : val;
    return Math.max(0, Math.min(raw, orderSubtotal));
  };

  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = subtotal > 0 ? 40 : 0;
  const couponDiscount = appliedCoupon ? computeCouponDiscount(appliedCoupon, subtotal) : 0;
  const totalPayable = Math.max(0, subtotal + deliveryFee - couponDiscount);

  const tryApplyCoupon = (couponObj) => {
    if (!couponObj) return;
    const minReq = Number(couponObj.minOrder || 0);
    if (subtotal < minReq) {
      onShowToast(`Minimum order ₹${minReq} required for ${couponObj.code}`);
      return;
    }
    const saved = computeCouponDiscount(couponObj, subtotal);
    setAppliedCoupon(couponObj);
    setCouponCodeInput('');
    onShowToast(`Coupon ${couponObj.code} applied! Saved ₹${saved}`);
  };

  const handleManualCoupon = () => {
    const code = couponCodeInput.trim().toUpperCase();
    if (!code) {
      onShowToast('Please enter a coupon code');
      return;
    }
    const found = activeCoupons.find((c) => c.code === code);
    if (!found) {
      onShowToast(`Coupon "${code}" is invalid or expired`);
      return;
    }
    tryApplyCoupon(found);
  };

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handleConfirmOrder = () => {
    if (items.length === 0) {
      onShowToast('Your cart is empty!');
      return;
    }
    if (placing) return;
    setPlacing(true);
    const orderId = `OB${Math.floor(12457 + Math.random() * 900)}`;
    const chosenMethod = UPI_APPS.find((u) => u.id === selectedUpi)?.name || 'COD';
    const summary = {
      orderId,
      totalPayable,
      address: activeAddress?.address || 'Tellapur, Hyderabad',
      upi: chosenMethod,
      paymentMode: selectedUpi === 'cod' ? 'COD' : 'Razorpay',
    };
    onPlaceOrder(summary, (isSuccess = true) => {
      setPlacing(false);
      if (isSuccess) {
        setConfirmedOrder(summary);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  if (confirmedOrder) {
    return (
      <div className="co-confirm-page">
        <div className="co-confirm-card">
          <div className="co-confirm-icon">
            <CheckCircle2 size={54} color="#3b7a1e" />
          </div>
          <h1>Order Confirmed!</h1>
          <p className="co-confirm-id">Order ID: #{confirmedOrder.orderId}</p>
          <p className="co-confirm-desc">
            Thank you for choosing Organic Bandi. Your pure, farm-fresh order is confirmed via{' '}
            <strong>{confirmedOrder.upi}</strong>.
          </p>
          <div className="co-confirm-details">
            <div><strong>Amount Paid:</strong> ₹{confirmedOrder.totalPayable}</div>
            <div><strong>Delivery Estimate:</strong> Standard (2–3 Days)</div>
            <div><strong>Delivery To:</strong> {confirmedOrder.address}</div>
          </div>
          <div className="about-cta-row" style={{ marginTop: 14 }}>
            <button type="button" className="add-cart-btn" onClick={onViewOrders}>
              View My Orders
            </button>
            <button type="button" className="pd-buy-btn" onClick={onBack}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="co-page">
      {/* Top Bar + 4-Step Stepper (Cart -> Address -> Payment -> Order) */}
      <div className="subpage-top-bar" style={{ paddingLeft: 2, paddingRight: 2 }}>
        <button type="button" className="subpage-back-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1>Checkout</h1>
      </div>

      <div className="co-stepper4">
        <div className="co-step4 done">
          <div className="co-s4-circle">
            <ShoppingCart size={13} color="#fff" />
          </div>
          <span>Cart</span>
        </div>
        <div className="co-s4-bar active" />
        <div className="co-step4 current">
          <div className="co-s4-circle">
            <MapPin size={13} color="#fff" />
          </div>
          <span>Address</span>
        </div>
        <div className="co-s4-bar" />
        <div className="co-step4">
          <div className="co-s4-circle">
            <CreditCard size={13} color="#7e8777" />
          </div>
          <span>Payment</span>
        </div>
        <div className="co-s4-bar" />
        <div className="co-step4">
          <div className="co-s4-circle">
            <Check size={13} color="#7e8777" />
          </div>
          <span>Order</span>
        </div>
      </div>

      {/* Order Items Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">Order Items ({items.length})</span>
          <button type="button" className="co-add-more-btn" onClick={onAddMoreItems}>
            <PlusCircle size={14} /> Add More Items
          </button>
        </div>

        <div className="co-items-list">
          {items.map((item) => {
            const key = `${item.id}__${item.weight}`;
            return (
              <div key={key} className="co-item-row">
                <img src={item.image} alt={item.name} className="co-item-img" />
                <div className="co-item-mid">
                  <div className="co-item-name">{item.name}</div>
                  <div className="co-item-qty">{item.weight}</div>
                  <div className="co-item-price-line">
                    <span className="co-p-now">₹{item.price * item.qty}</span>
                    {item.mrp && <span className="co-p-mrp">₹{item.mrp * item.qty}</span>}
                    {item.discount && <span className="discount-pill">{item.discount}</span>}
                  </div>
                </div>
                <div className="co-item-actions">
                  <div className="co-qty-pill">
                    <button type="button" onClick={() => onUpdateQty(key, -1)} aria-label="Decrease">
                      <Minus size={13} />
                    </button>
                    <span>{item.qty}</span>
                    <button type="button" onClick={() => onUpdateQty(key, 1)} aria-label="Increase">
                      <Plus size={13} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="co-trash-btn"
                    onClick={() => onRemoveItem(key)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Grand Apply Coupon Section */}
        <div className="co-coupon-grand">
          <div className="co-cg-head">
            <span className="co-cg-title">
              <BadgePercent size={17} color="#3b7a1e" /> Apply Coupon &amp; Save
            </span>
            {appliedCoupon && couponDiscount > 0 && (
              <span className="co-cg-saved" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {appliedCoupon.code} &bull; -₹{couponDiscount}
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    onShowToast('Coupon removed');
                  }}
                  aria-label="Remove coupon"
                  style={{ background: 'none', border: 'none', color: '#673b11', fontWeight: 900, cursor: 'pointer', padding: 0, lineHeight: 1 }}
                >
                  ×
                </button>
              </span>
            )}
          </div>

          <div className="co-cg-input-row">
            <Tag size={15} color="#673b11" />
            <input
              type="text"
              value={couponCodeInput}
              onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
              placeholder="Enter promo code..."
              className="co-coupon-input"
            />
            <button type="button" className="co-cg-apply" onClick={handleManualCoupon}>
              Apply
            </button>
          </div>

          <div className="co-coupon-list" style={{ paddingBottom: 0 }}>
            {activeCoupons.map((c) => {
              const labelSave = c.discountType === 'Percentage %' ? `${c.discountValue}% OFF` : `Save ₹${c.discountValue}`;
              return (
                <button
                  key={c.code}
                  type="button"
                  className={`co-coupon-chip ${appliedCoupon?.code === c.code ? 'active' : ''}`}
                  onClick={() => tryApplyCoupon(c)}
                >
                  <strong>{c.code}</strong> &bull; {labelSave}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Select Delivery Address Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <MapPin size={16} color="#3b7a1e" /> Select Delivery Address
          </span>
          <button type="button" className="co-add-more-btn" onClick={onManageAddresses}>
            Add New +
          </button>
        </div>

        <div className="co-addr-list">
          {addresses.map((addr) => {
            const isSelected = addr.id === activeAddress?.id;
            return (
              <div
                key={addr.id}
                className={`co-addr-option ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectAddress(addr.id)}
              >
                <span className="co-radio">{isSelected && <span className="co-radio-dot" />}</span>
                <div className="co-addr-mid">
                  <div className="co-addr-top">
                    <strong>{addr.label}</strong>
                    {addr.id === addresses[0]?.id && <span className="addr-default-badge">Default</span>}
                  </div>
                  <div className="co-addr-desc">{addr.address}</div>
                </div>
                <button
                  type="button"
                  className="co-edit-addr-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onManageAddresses();
                  }}
                  aria-label="Edit address"
                >
                  <Pencil size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delivery Option */}
      <div className="co-card co-inline-row">
        <span className="co-card-title">
          <Truck size={16} color="#3b7a1e" /> Delivery Option
        </span>
        <span className="co-slot-badge">Standard (2–3 Days)</span>
      </div>

      {/* Payment Method (COD & Online UPI/Razorpay) */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <Smartphone size={16} color="#3b7a1e" /> Payment Method (COD / UPI)
          </span>
          <span className="co-perk-right">Instant &amp; Secure</span>
        </div>

        <div className="co-upi-grid">
          {UPI_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              className={`co-upi-opt ${selectedUpi === app.id ? 'active' : ''}`}
              onClick={() => setSelectedUpi(app.id)}
            >
              <span className="co-radio">
                {selectedUpi === app.id && <span className="co-radio-dot" />}
              </span>
              <span>{app.name}</span>
            </button>
          ))}
        </div>

        {selectedUpi === 'upi-id' && (
          <input
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            placeholder="Enter your UPI ID (e.g. name@okaxis)"
            className="addr-input"
            style={{ marginTop: 8 }}
          />
        )}
      </div>

      {/* Price Details Card */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <FileText size={16} color="#3b7a1e" /> Price Details
          </span>
        </div>
        <div className="co-bill-rows">
          <div className="co-bill-row">
            <span>Item Total ({itemCount} Items)</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="co-bill-row">
            <span>Delivery Fee</span>
            <span>₹{deliveryFee}</span>
          </div>
          <div className="co-bill-row discount">
            <span>Coupon Discount</span>
            <span>-₹{couponDiscount}</span>
          </div>
          <div className="co-bill-total">
            <span>Total Payable</span>
            <span>₹{totalPayable}</span>
          </div>
        </div>
      </div>

      {/* Place Order Button */}
      <button type="button" className="co-place-btn" onClick={handleConfirmOrder} disabled={placing}>
        <Lock size={17} /> {placing ? 'Processing Order...' : `Place Order (₹${totalPayable})`}
      </button>
    </div>
  );
}
