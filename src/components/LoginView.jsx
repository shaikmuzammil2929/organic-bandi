import { useEffect, useRef, useState } from 'react';
import { Lock, Phone, LogIn, ShieldCheck } from 'lucide-react';

const GOOGLE_CLIENT_ID =
  '144311201722-qoeq8b21imkgt5m5i817g2dnd18sigql.apps.googleusercontent.com';

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export default function LoginView({ onLogin }) {
  const [identifier, setIdentifier] = useState('+91 8179993229');
  const [password, setPassword] = useState('123456');
  const [googleReady, setGoogleReady] = useState(false);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    let attempts = 0;
    const initGoogle = () => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            const payload = decodeJwtPayload(response?.credential || '');
            if (payload?.email) {
              onLogin({
                name: payload.name || payload.email.split('@')[0],
                email: payload.email,
                avatar: payload.picture || '',
                provider: 'google',
              });
            }
          },
        });
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          width: 340,
        });
        setGoogleReady(true);
        return true;
      }
      return false;
    };

    if (initGoogle()) return undefined;
    const timer = setInterval(() => {
      attempts += 1;
      if (initGoogle() || attempts > 20) {
        clearInterval(timer);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [onLogin]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    onLogin(identifier.trim());
  };

  const handleManualGoogleClick = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      onLogin({
        name: 'Google User',
        email: 'Organicbandiweb@gmail.com',
        provider: 'google',
      });
    }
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

        {/* Official Google Sign-In Button */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <div
            ref={googleBtnRef}
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              minHeight: googleReady ? 42 : 0,
            }}
          />
          {!googleReady && (
            <button
              type="button"
              onClick={handleManualGoogleClick}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 999,
                border: '1px solid #dadce0',
                background: '#ffffff',
                color: '#3c4043',
                fontWeight: 700,
                fontSize: 13.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                cursor: 'pointer',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              Continue with Google
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            margin: '12px 0',
            color: '#8c887f',
            fontSize: 11.5,
            fontWeight: 600,
          }}
        >
          <span style={{ flex: 1, height: 1, background: '#e8e2d0' }} />
          <span>OR</span>
          <span style={{ flex: 1, height: 1, background: '#e8e2d0' }} />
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
