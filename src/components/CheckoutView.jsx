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
  Gift,
  Truck,
  Pencil,
  CheckCircle2,
  Smartphone,
} from 'lucide-react';
import { AVAILABLE_COUPONS } from '../data/mockData';

const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay (UPI)' },
  { id: 'phonepe', name: 'PhonePe (UPI)' },
  { id: 'paytm', name: 'Paytm UPI' },
  { id: 'upi-id', name: 'Enter UPI ID (BHIM / Any App)' },
];

export default function CheckoutView({
  items,
  addresses,
  selectedAddressId,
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
  const [couponOpen, setCouponOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(AVAILABLE_COUPONS[0]);
  const [useCoins, setUseCoins] = useState(false);
  const [selectedUpi, setSelectedUpi] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = subtotal > 0 ? 40 : 0;
  const couponDiscount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
  const coinsDiscount = useCoins ? Math.min(62, Math.max(0, subtotal - couponDiscount)) : 0;
  const totalPayable = Math.max(0, subtotal + deliveryFee - couponDiscount - coinsDiscount);

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handleConfirmOrder = () => {
    if (items.length === 0) {
      onShowToast('Your cart is empty!');
      return;
    }
    const orderId = `OB${Math.floor(12457 + Math.random() * 900)}`;
    const summary = {
      orderId,
      totalPayable,
      address: activeAddress?.address || '',
      upi: UPI_APPS.find((u) => u.id === selectedUpi)?.name || 'UPI Payment',
    };
    onPlaceOrder(summary);
    setConfirmedOrder(summary);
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

        {/* Apply Coupon & Reward Coins */}
        <div className="co-perk-row" onClick={() => setCouponOpen((v) => !v)}>
          <span className="co-perk-left">
            <Tag size={16} color="#3b7a1e" /> Apply Coupon
            {appliedCoupon && <span className="co-applied-tag">{appliedCoupon.code}</span>}
          </span>
          <span className="co-perk-right">Select Coupon &gt;</span>
        </div>

        {couponOpen && (
          <div className="co-coupon-list">
            {AVAILABLE_COUPONS.map((c) => (
              <button
                key={c.code}
                type="button"
                className={`co-coupon-chip ${appliedCoupon?.code === c.code ? 'active' : ''}`}
                onClick={() => {
                  setAppliedCoupon(c);
                  setCouponOpen(false);
                  onShowToast(`Applied ${c.code} (-₹${c.discount})`);
                }}
              >
                <strong>{c.code}</strong> &bull; Save ₹{c.discount}
              </button>
            ))}
          </div>
        )}

        <div className="co-perk-row" style={{ borderBottom: 'none', paddingBottom: 2 }}>
          <span className="co-perk-left">
            <Gift size={16} color="#3b7a1e" />
            <div>
              <div>Use Reward Coins</div>
              <div className="co-coins-sub">You have 250 Coins (₹62.50)</div>
            </div>
          </span>
          <button
            type="button"
            className={`co-switch ${useCoins ? 'on' : ''}`}
            onClick={() => setUseCoins((v) => !v)}
            aria-label="Toggle reward coins"
          >
            <span className="co-switch-knob" />
          </button>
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

      {/* UPI Payment Method */}
      <div className="co-card">
        <div className="co-card-head">
          <span className="co-card-title">
            <Smartphone size={16} color="#3b7a1e" /> UPI Payment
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
          {coinsDiscount > 0 && (
            <div className="co-bill-row discount">
              <span>Reward Coins</span>
              <span>-₹{coinsDiscount}</span>
            </div>
          )}
          <div className="co-bill-total">
            <span>Total Payable</span>
            <span>₹{totalPayable}</span>
          </div>
        </div>
      </div>

      {/* Place Order Button */}
      <button type="button" className="co-place-btn" onClick={handleConfirmOrder}>
        <Lock size={17} /> Place Order (₹{totalPayable})
      </button>
    </div>
  );
}
