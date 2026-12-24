import { useState } from 'react';
import { ArrowLeft, MapPin, Home, Users, Heart, MapPinned, Pencil, Trash2, Check } from 'lucide-react';

const ADDR_TYPES = [
  { id: 'Home', label: 'Home', icon: Home },
  { id: 'Friend', label: 'Friend', icon: Users },
  { id: 'Family', label: 'Family', icon: Heart },
  { id: 'Other', label: 'Other', icon: MapPinned },
];

export default function AddressView({
  addresses,
  defaultAddressId,
  onSaveAddress,
  onDeleteAddress,
  onSetDefault,
  onBack,
  onShowToast,
}) {
  const [addrType, setAddrType] = useState('Home');
  const [label, setLabel] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [flatNo, setFlatNo] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [isDefault, setIsDefault] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullAddress.trim()) return;
    const composed = [flatNo.trim(), fullAddress.trim(), landmark.trim(), city.trim(), pincode.trim()]
      .filter(Boolean)
      .join(', ');

    onSaveAddress(
      {
        id: editingId || `addr-${Date.now()}`,
        label: label.trim() || addrType,
        type: addrType,
        name: 'Priya',
        address: composed,
        phone: '+91 8179993229',
      },
      isDefault
    );

    setLabel('');
    setFullAddress('');
    setFlatNo('');
    setLandmark('');
    setCity('');
    setPincode('');
    setEditingId(null);
    onShowToast(editingId ? 'Address updated!' : 'New address saved!');
  };

  const handleEdit = (addr) => {
    setEditingId(addr.id);
    setAddrType(addr.type || 'Home');
    setLabel(addr.label);
    setFullAddress(addr.address);
    setIsDefault(addr.id === defaultAddressId);
  };

  const renderTypeIcon = (type) => {
    switch (type) {
      case 'Friend':
        return <Users size={18} color="#3b7a1e" />;
      case 'Family':
        return <Heart size={18} color="#3b7a1e" />;
      case 'Other':
        return <MapPin size={18} color="#3b7a1e" />;
      default:
        return <Home size={18} color="#3b7a1e" />;
    }
  };

  return (
    <div className="addr-page">
      <div className="subpage-top-bar">
        <button type="button" className="subpage-back-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1>My Address</h1>
      </div>

      {/* Add New Address Card */}
      <form className="addr-form-card" onSubmit={handleSubmit}>
        <div className="addr-form-head">
          <MapPin size={22} color="#3b7a1e" />
          <div>
            <div className="addr-form-title">
              {editingId ? 'Edit Address' : 'Add New Address'}
            </div>
            <div className="addr-form-sub">Save your delivery locations for a faster checkout</div>
          </div>
        </div>

        <div className="addr-type-grid">
          {ADDR_TYPES.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`addr-type-pill ${addrType === t.id ? 'active' : ''}`}
                onClick={() => setAddrType(t.id)}
              >
                <Icon size={18} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Address Label (e.g., Home)"
          className="addr-input"
        />
        <input
          required
          value={fullAddress}
          onChange={(e) => setFullAddress(e.target.value)}
          placeholder="Enter your full address"
          className="addr-input"
        />

        <div className="addr-two-col">
          <input
            value={flatNo}
            onChange={(e) => setFlatNo(e.target.value)}
            placeholder="House / Flat No."
            className="addr-input"
          />
          <input
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            placeholder="Landmark (Optional)"
            className="addr-input"
          />
        </div>

        <div className="addr-two-col">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="addr-input"
          />
          <input
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="Pincode"
            className="addr-input"
          />
        </div>

        <label className="addr-default-check">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
          />
          <span className="addr-checkbox-ui">{isDefault && <Check size={12} color="#fff" />}</span>
          <span>Set as Default Address</span>
        </label>

        <button type="submit" className="add-cart-btn" style={{ padding: '11px 14px', fontSize: 14 }}>
          {editingId ? 'Update Address' : 'Save Address'}
        </button>
      </form>

      {/* Saved Addresses */}
      <div className="addr-saved-section">
        <h2 className="section-title" style={{ marginBottom: 8 }}>Saved Addresses</h2>
        <div className="addr-saved-list">
          {addresses.map((addr) => {
            const isDef = addr.id === defaultAddressId;
            return (
              <div key={addr.id} className="addr-saved-card" onClick={() => onSetDefault(addr.id)}>
                <div className="addr-saved-icon">{renderTypeIcon(addr.type)}</div>
                <div className="addr-saved-mid">
                  <div className="addr-saved-title-row">
                    <strong>{addr.label}</strong>
                    {isDef && <span className="addr-default-badge">Default</span>}
                  </div>
                  <div className="addr-saved-text">{addr.address}</div>
                </div>
                <div className="addr-saved-actions" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => handleEdit(addr)} aria-label="Edit address">
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAddress(addr.id)}
                    aria-label="Delete address"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
