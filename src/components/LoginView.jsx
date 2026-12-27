import { useState } from 'react';
import { Lock, Phone, LogIn, ShieldCheck } from 'lucide-react';

export default function LoginView({ onLogin }) {
  const [identifier, setIdentifier] = useState('+91 8179993229');
  const [password, setPassword] = useState('123456');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    onLogin(identifier.trim());
  };

  return (
    <div style={{ padding: '16px 4px 28px' }}>
      <div
        style={{
          background: '#ffffff',
          borderRadius: 18,
          border: '1px solid #ece6d5',
          padding: '24px 18px',
          maxWidth: 420,
          margin: '8px auto',
          boxShadow: '0 6px 22px rgba(78, 38, 9, 0.08)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <img
            src="/images/logo-clean.png"
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Organic Bandi"
            style={{ height: 64, margin: '0 auto 10px' }}
          />
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#4e2609', margin: 0 }}>
            Login to Organic Bandi
          </h2>
          <p style={{ fontSize: 12.5, color: '#6b7265', marginTop: 4 }}>
            Sign in to view My Orders, Saved Addresses &amp; your Profile
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700, color: '#4e2609' }}>
            <span>Mobile Number or Email</span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Phone size={15} color="#6b7265" style={{ position: 'absolute', left: 12 }} />
              <input
                required
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter mobile number or email"
                className="addr-input"
                style={{ paddingLeft: 36, width: '100%' }}
              />
            </div>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700, color: '#4e2609' }}>
            <span>Password / OTP</span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock size={15} color="#6b7265" style={{ position: 'absolute', left: 12 }} />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password or OTP"
                className="addr-input"
                style={{ paddingLeft: 36, width: '100%' }}
              />
            </div>
          </label>

          <button
            type="submit"
            className="add-cart-btn"
            style={{
              marginTop: 6,
              padding: '11px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: 14,
            }}
          >
            <LogIn size={16} /> Login
          </button>
        </form>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            marginTop: 14,
            fontSize: 11.5,
            color: '#3b7a1e',
            fontWeight: 600,
          }}
        >
          <ShieldCheck size={14} /> 100% Secure &amp; Private Login
        </div>
      </div>
    </div>
  );
}
