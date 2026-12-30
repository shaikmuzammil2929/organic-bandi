import { ArrowLeft, CheckCircle2, Clock, MapPin, Package, Truck, XCircle } from 'lucide-react';

const TRACK_STAGES = [
  'Order Placed',
  'Pending',
  'Processing',
  'Shipped',
  'In Transit',
  'Out for Delivery',
  'Delivered',
];

function getStageIndex(status = 'Pending') {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'delivered') return 6;
  if (s === 'out for delivery') return 5;
  if (s === 'in transit') return 4;
  if (s === 'shipped') return 3;
  if (s === 'processing' || s === 'confirmed' || s === 'packed' || s === 'ready to ship') return 2;
  if (s === 'pending') return 1;
  return 0;
}

export default function TrackOrderView({ order, onBack }) {
  if (!order) return null;

  const status = order.status || 'Pending';
  const isCancelled = ['cancelled', 'returned', 'refunded'].includes(status.toLowerCase());
  const activeStageIdx = getStageIndex(status);

  return (
    <div className="track-order-page" style={{ paddingBottom: 32 }}>
      <div className="subpage-top-bar">
        <button type="button" className="subpage-back-btn" onClick={onBack} aria-label="Back to orders">
          <ArrowLeft size={20} />
        </button>
        <h1>Track Order #{order.id}</h1>
      </div>

      {/* Order Summary Banner */}
      <div className="track-summary-card">
        <div className="track-sum-top">
          <div>
            <div className="track-sum-id">Order #{order.id}</div>
            <div className="track-sum-date">Placed on {order.date}</div>
          </div>
          <span className={`track-status-badge ${isCancelled ? 'cancelled' : 'active'}`}>
            {status}
          </span>
        </div>

        <div className="track-sum-meta">
          <div>
            <MapPin size={14} color="#795548" />
            <span>{order.deliveryAddress || order.location || 'Tellapur, Hyderabad'}</span>
          </div>
          <div>
            <Package size={14} color="#795548" />
            <span>
              {order.total} &bull; {order.payment || 'COD'}
            </span>
          </div>
          {(order.awbCode || order.shiprocketId || order.courierName) && (
            <div>
              <Truck size={14} color="#795548" />
              <span>
                {order.courierName ? `${order.courierName} • ` : ''}
                {order.awbCode ? `AWB: ${order.awbCode}` : `Shipment ID: ${order.shiprocketId}`}
              </span>
            </div>
          )}
          {order.estimatedDelivery && (
            <div>
              <Clock size={14} color="#795548" />
              <span>Estimated Delivery: {order.estimatedDelivery}</span>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="track-timeline-card">
        <h2 className="track-tl-title">Order Status Timeline</h2>

        {isCancelled ? (
          <div className="track-cancelled-box">
            <XCircle size={22} color="#b91c1c" />
            <div>
              <strong>Order {status}</strong>
              <p>This order has been marked as {status.toLowerCase()}.</p>
            </div>
          </div>
        ) : (
          <div className="track-timeline-list">
            {TRACK_STAGES.map((stage, idx) => {
              const completed = idx <= activeStageIdx;
              const isCurrent = idx === activeStageIdx;
              return (
                <div key={stage} className={`track-step ${completed ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                  <div className="track-step-marker">
                    <div className="track-step-dot">
                      {completed ? <CheckCircle2 size={15} color="#fff" /> : <Clock size={13} color="#a1887f" />}
                    </div>
                    {idx < TRACK_STAGES.length - 1 && <div className="track-step-line" />}
                  </div>
                  <div className="track-step-body">
                    <div className="track-step-name">{stage}</div>
                    <div className="track-step-sub">
                      {isCurrent
                        ? 'Current Status'
                        : completed
                          ? 'Completed'
                          : 'Upcoming'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Ordered Items */}
      {Array.isArray(order.items) && order.items.length > 0 && (
        <div className="track-items-card">
          <h2 className="track-tl-title">Ordered Items ({order.items.length})</h2>
          <div className="track-items-list">
            {order.items.map((it, idx) => (
              <div key={idx} className="track-item-row">
                <img src={it.image || '/images/prod-brown-rice.jpg'} alt={it.name} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#4e2609' }}>{it.name}</div>
                  <div style={{ fontSize: 11.5, color: '#795548' }}>
                    {it.weight ? `${it.weight} • ` : ''}Qty: {it.qty || 1}
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#5d4037' }}>
                  ₹{Number(it.price || 0) * Number(it.qty || 1)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
