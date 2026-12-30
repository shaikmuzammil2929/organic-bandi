import { useState } from 'react';
import {
  ShoppingBag,
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  ShoppingCart,
  MapPin,
  ChevronRight,
} from 'lucide-react';

const ORDER_TABS = [
  { id: 'All', label: 'All Orders', icon: Package },
  { id: 'Pending', label: 'Pending', icon: Clock },
  { id: 'Processing', label: 'Processing', icon: Clock },
  { id: 'Shipped', label: 'Shipped', icon: Truck },
  { id: 'Delivered', label: 'Delivered', icon: CheckCircle2 },
  { id: 'Cancelled', label: 'Cancelled', icon: XCircle },
];

export default function OrdersView({ orders, onOrderAction, onTrackOrder }) {
  const [activeStatus, setActiveStatus] = useState('All');

  const visibleOrders = orders.filter((order) => {
    if (activeStatus === 'All') return true;
    if (activeStatus === 'Processing') {
      return ['Confirmed', 'Processing', 'Packed', 'Ready to Ship'].includes(order.status);
    }
    if (activeStatus === 'Shipped') {
      return ['Shipped', 'Out for Delivery'].includes(order.status);
    }
    if (activeStatus === 'Cancelled') {
      return ['Cancelled', 'Returned', 'Refunded'].includes(order.status);
    }
    return order.status === activeStatus;
  });

  const renderStatusPill = (status) => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="status-pill status-delivered">
            <CheckCircle2 size={11} /> Delivered
          </span>
        );
      case 'Shipped':
      case 'Out for Delivery':
        return (
          <span className="status-pill status-shipped">
            <Truck size={11} /> {status}
          </span>
        );
      case 'Cancelled':
      case 'Returned':
      case 'Refunded':
        return (
          <span className="status-pill status-cancelled">
            <XCircle size={11} /> {status}
          </span>
        );
      default:
        return (
          <span className="status-pill status-processing">
            <Clock size={11} /> {status || 'Pending'}
          </span>
        );
    }
  };

  const renderActionIcon = (type) => {
    switch (type) {
      case 'cart':
        return <ShoppingCart size={12} />;
      case 'pin':
        return <MapPin size={12} />;
      case 'clock':
        return <Clock size={12} />;
      default:
        return null;
    }
  };

  return (
    <div>
      {/* Grand Header Banner with image copy 6.png */}
      <div
        className="orders-banner"
        style={{ backgroundImage: "url('/images/hero-bg.png')" }}
      >
        <div className="orders-banner-left">
          <div className="orders-bag-circle">
            <ShoppingBag size={22} color="#ffffff" />
          </div>
          <div>
            <div className="orders-banner-title">My Orders</div>
            <div className="orders-banner-sub">
              Track, manage and reorder your organic purchases
            </div>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="orders-tabs">
        {ORDER_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`orders-tab ${activeStatus === tab.id ? 'active' : ''}`}
              onClick={() => setActiveStatus(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      <div className="orders-list">
        {visibleOrders.map((order) => (
          <div key={order.id} className="order-card">
            <img src={order.mainImage} alt={order.id} className="order-main-img" />

            <div className="order-mid">
              <div className="order-id">Order #{order.id}</div>
              <div className="order-date">{order.date}</div>

              {order.thumbs.length > 0 ? (
                <div className="order-thumbs-row">
                  {order.thumbs.map((thumb, idx) => (
                    <img key={idx} src={thumb} alt="" className="order-mini-thumb" />
                  ))}
                  {order.extraCount > 0 && (
                    <span className="order-extra-badge">+{order.extraCount}</span>
                  )}
                </div>
              ) : (
                <div className="order-desc">{order.description}</div>
              )}

              <div className="order-total">
                {order.total} {order.subtitle && <span>{order.subtitle}</span>}
              </div>
              {(order.awbCode || order.shiprocketId) && (
                <div style={{ fontSize: '11px', color: '#2f6915', marginTop: '3px', fontWeight: 600 }}>
                  {order.courierName ? `${order.courierName} • ` : ''}
                  {order.awbCode ? `AWB: ${order.awbCode}` : `Shipment: ${order.shiprocketId}`}
                </div>
              )}
            </div>

            <div className="order-right">
              {renderStatusPill(order.status)}
              <ChevronRight size={16} color="#795548" />
              {!['Delivered', 'Cancelled', 'Returned', 'Refunded'].includes(order.status) ? (
                <button
                  className="order-action-btn"
                  onClick={() => (onTrackOrder ? onTrackOrder(order) : onOrderAction(order))}
                >
                  <Truck size={12} />
                  Track Order
                </button>
              ) : (
                <button
                  className="order-action-btn"
                  onClick={() => onOrderAction(order)}
                >
                  {renderActionIcon(order.actionIcon)}
                  {order.actionLabel}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
