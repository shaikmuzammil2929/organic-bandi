import { useEffect, useRef, useState } from 'react';
import { Lock, Mail, LogIn, UserPlus, User, ShieldCheck, KeyRound, CheckCircle2 } from 'lucide-react';
import {
  sendEmailOtp,
  verifyEmailOtp,
  sendForgotPasswordEmail,
  resetPasswordWithToken,
  fetchServerStore,
  saveServerStore,
  apiRegisterCustomer,
  apiLoginCustomer,
  apiGoogleAuth,
  setCustomerToken,
} from '../utils/integrations';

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

export default function LoginView({ onLogin, initialResetToken = '', initialResetEmail = '', onClearReset }) {
  const [mode, setMode] = useState(initialResetToken ? 'reset' : 'login'); // 'login' | 'register' | 'otp' | 'forgot' | 'reset'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(initialResetEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [googleReady, setGoogleReady] = useState(false);
  const googleBtnRef = useRef(null);
  const tokenClientRef = useRef(null);

  useEffect(() => {
    if (initialResetToken) {
      setMode('reset');
      if (initialResetEmail) setEmail(initialResetEmail);
    }
  }, [initialResetToken, initialResetEmail]);

  useEffect(() => {
    let attempts = 0;
    const initGoogle = () => {
      if (window.google?.accounts) {
        if (window.google.accounts.id && googleBtnRef.current) {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            ux_mode: 'popup',
            itp_support: true,
            callback: async (response) => {
              const payload = decodeJwtPayload(response?.credential || '');
              if (payload?.email) {
                const gData = {
                  name: payload.name || payload.email.split('@')[0],
                  email: payload.email,
                  avatar: payload.picture || '',
                };
                try {
                  const apiRes = await apiGoogleAuth(gData);
                  if (apiRes.ok && apiRes.token) {
                    setCustomerToken(apiRes.token);
                    onLogin({ ...apiRes.customer, addresses: apiRes.addresses, orders: apiRes.orders, provider: 'google' });
                    return;
                  }
                } catch { /* fallback */ }
                onLogin({ ...gData, provider: 'google' });
              }
            },
          });
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'pill',
            width: 320,
          });
          setGoogleReady(true);
        }

        if (window.google.accounts.oauth2) {
          tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: 'openid email profile',
            error_callback: () => {
              setError('Google popup was blocked or closed. Please open in Chrome/Safari or use Email / Email OTP.');
            },
            callback: async (tokenResp) => {
              if (!tokenResp?.access_token) return;
              try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResp.access_token}` },
                });
                const info = await res.json();
                if (info?.email) {
                  const gData = {
                    name: info.name || info.email.split('@')[0],
                    email: info.email,
                    avatar: info.picture || '',
                  };
                  try {
                    const apiRes = await apiGoogleAuth(gData);
                    if (apiRes.ok && apiRes.token) {
                      setCustomerToken(apiRes.token);
                      onLogin({ ...apiRes.customer, addresses: apiRes.addresses, orders: apiRes.orders, provider: 'google' });
                      return;
                    }
                  } catch { /* fallback */ }
                  onLogin({ ...gData, provider: 'google' });
                }
              } catch {
                setError('Google sign-in failed. Please try again.');
              }
            },
          });
        }
        return true;
      }
      return false;
    };

    if (initGoogle()) return undefined;
    const timer = setInterval(() => {
      attempts += 1;
      if (initGoogle() || attempts > 24) {
        clearInterval(timer);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [onLogin]);

  const loadMergedUsers = async () => {
    let localUsers = [];
    try {
      localUsers = JSON.parse(localStorage.getItem('organic_bandi_users') || '[]');
    } catch {
      localUsers = [];
    }
    const remote = await fetchServerStore();
    const remoteUsers = Array.isArray(remote?.users) ? remote.users : [];
    const byEmail = new Map();
    [...localUsers, ...remoteUsers].forEach((u) => {
      if (u?.email) byEmail.set(u.email.toLowerCase(), u);
    });
    return Array.from(byEmail.values());
  };

  const saveUsersEverywhere = (users) => {
    try {
      localStorage.setItem('organic_bandi_users', JSON.stringify(users));
    } catch { /* ignore */ }
    saveServerStore({ users });
  };

  const handleSendOtp = async (purpose) => {
    setError('');
    setInfoMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address first.');
      return;
    }
    setLoading(true);
    try {
      const res = await sendEmailOtp(cleanEmail, purpose);
      if (res.ok && res.otpToken) {
        setOtpToken(res.otpToken);
        setOtpSent(true);
        setInfoMsg(`6-digit OTP sent to ${cleanEmail}. Check your inbox!`);
      } else {
        setError(res.error || 'Could not send OTP email.');
      }
    } catch {
      setError('Failed to send OTP. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'forgot') {
      if (!cleanEmail || !cleanEmail.includes('@')) {
        setError('Please enter your registered email address.');
        return;
      }
      setLoading(true);
      try {
        const res = await sendForgotPasswordEmail(cleanEmail);
        if (res.ok) {
          setInfoMsg(`Password reset link sent to ${cleanEmail}. Check your inbox!`);
        } else {
          setError(res.error || 'Could not send reset email.');
        }
      } catch {
        setError('Failed to send reset link.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'reset') {
      if (!password || password.length < 4) {
        setError('New password must be at least 4 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setLoading(true);
      try {
        const res = await resetPasswordWithToken(initialResetToken, password);
        if (res.ok) {
          const targetEmail = (res.email || cleanEmail).toLowerCase();
          const users = await loadMergedUsers();
          const idx = users.findIndex((u) => u.email === targetEmail);
          if (idx >= 0) {
            users[idx] = { ...users[idx], password };
          } else {
            users.push({ name: targetEmail.split('@')[0], email: targetEmail, password });
          }
          saveUsersEverywhere(users);
          onClearReset?.();
          setPassword('');
          setConfirmPassword('');
          setMode('login');
          setEmail(targetEmail);
          setInfoMsg('Password updated! Please login with your new password.');
        } else {
          setError(res.error || 'Reset link is invalid or expired.');
        }
      } catch {
        setError('Failed to reset password.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'otp') {
      if (!otpSent || !otpToken) {
        await handleSendOtp('Email OTP Login');
        return;
      }
      setLoading(true);
      try {
        const res = await verifyEmailOtp(cleanEmail, otp, otpToken);
        if (!res.ok) {
          setError(res.error || 'Invalid OTP.');
          setLoading(false);
          return;
        }
        const users = await loadMergedUsers();
        const matched = users.find((u) => u.email === cleanEmail);
        onLogin({
          name: matched?.name || cleanEmail.split('@')[0],
          email: cleanEmail,
          provider: 'email-otp',
        });
      } catch {
        setError('OTP verification failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setLoading(true);
    try {
      const users = await loadMergedUsers();

      if (mode === 'register') {
        if (!fullName.trim()) {
          setError('Please enter your full name.');
          setLoading(false);
          return;
        }
        if (!otpSent || !otpToken) {
          setLoading(false);
          await handleSendOtp('Registration');
          return;
        }
        const otpRes = await verifyEmailOtp(cleanEmail, otp, otpToken);
        if (!otpRes.ok) {
          setError(otpRes.error || 'Invalid OTP.');
          setLoading(false);
          return;
        }
        try {
          const apiRes = await apiRegisterCustomer({ fullName: fullName.trim(), email: cleanEmail, password });
          if (apiRes.ok && apiRes.token) {
            setCustomerToken(apiRes.token);
            onLogin({ ...apiRes.customer, addresses: apiRes.addresses, orders: apiRes.orders, provider: 'email' });
            return;
          }
          if (apiRes.status === 409) {
            setError(apiRes.error);
            setLoading(false);
            return;
          }
        } catch { /* fallback if backend unreachable */ }
        const exists = users.find((u) => u.email === cleanEmail);
        if (exists) {
          setError('An account with this email already exists. Please login.');
          setLoading(false);
          return;
        }
        const newUser = { name: fullName.trim(), email: cleanEmail, password };
        saveUsersEverywhere([newUser, ...users]);
        onLogin({ name: newUser.name, email: newUser.email, provider: 'email' });
        return;
      }

      try {
        const apiRes = await apiLoginCustomer({ email: cleanEmail, password });
        if (apiRes.ok && apiRes.token) {
          setCustomerToken(apiRes.token);
          onLogin({ ...apiRes.customer, addresses: apiRes.addresses, orders: apiRes.orders, provider: 'email' });
          return;
        }
        if (apiRes.status === 401) {
          setError(apiRes.error || 'Incorrect email or password.');
          setLoading(false);
          return;
        }
      } catch { /* fallback if backend unreachable */ }

      // Fallback local check when backend is offline
      const matched = users.find((u) => u.email === cleanEmail);
      if (matched && matched.password !== password) {
        setError('Incorrect password. Please use your current password or click Forgot Password.');
        setLoading(false);
        return;
      }
      onLogin({
        name: matched?.name || cleanEmail.split('@')[0],
        email: cleanEmail,
        provider: 'email',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualGoogleClick = () => {
    setError('');
    if (tokenClientRef.current) {
      tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
    } else if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      setError('Google Sign-In is still loading. Please try again in a moment.');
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
            {mode === 'login' && 'Login to Organic Bandi'}
            {mode === 'register' && 'Create New Account'}
            {mode === 'otp' && 'Login with Email OTP'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Set New Password'}
          </h2>
          <p style={{ fontSize: 12.5, color: '#6b7265', marginTop: 4 }}>
            {mode === 'login' && 'Sign in with Email or Google to view Orders & Addresses'}
            {mode === 'register' && 'Verify your Email with OTP to create your account'}
            {mode === 'otp' && 'Receive a 6-digit OTP directly in your email inbox'}
            {mode === 'forgot' && 'We will email you a secure password reset link'}
            {mode === 'reset' && 'Enter your new password below'}
          </p>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                marginBottom: 14,
              }}
            >
              <div
                ref={googleBtnRef}
                style={{
                  width: '100%',
                  display: googleReady ? 'flex' : 'none',
                  justifyContent: 'center',
                  minHeight: 42,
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
          </>
        )}

        {error && (
          <div style={{ background: '#fdeeee', color: '#b91c1c', padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600, marginBottom: 10 }}>
            {error}
          </div>
        )}
        {infoMsg && (
          <div style={{ background: '#fff8e1', color: '#5d4037', border: '1px solid #eadfb8', padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={15} /> <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mode === 'register' && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700, color: '#4e2609' }}>
              <span>Full Name</span>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <User size={15} color="#6b7265" style={{ position: 'absolute', left: 12 }} />
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="addr-input"
                  style={{ paddingLeft: 36, width: '100%' }}
                />
              </div>
            </label>
          )}

          {mode !== 'reset' && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700, color: '#4e2609' }}>
              <span>Email Address</span>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={15} color="#6b7265" style={{ position: 'absolute', left: 12 }} />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="addr-input"
                  style={{ paddingLeft: 36, width: '100%' }}
                />
              </div>
            </label>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700, color: '#4e2609' }}>
              <span>{mode === 'reset' ? 'New Password' : 'Password'}</span>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={15} color="#6b7265" style={{ position: 'absolute', left: 12 }} />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'reset' ? 'Enter new password' : 'Enter your password'}
                  className="addr-input"
                  style={{ paddingLeft: 36, width: '100%' }}
                />
              </div>
            </label>
          )}

          {mode === 'reset' && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700, color: '#4e2609' }}>
              <span>Confirm New Password</span>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={15} color="#6b7265" style={{ position: 'absolute', left: 12 }} />
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="addr-input"
                  style={{ paddingLeft: 36, width: '100%' }}
                />
              </div>
            </label>
          )}

          {(mode === 'register' || mode === 'otp') && otpSent && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700, color: '#4e2609' }}>
              <span>Enter 6-Digit Email OTP</span>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <KeyRound size={15} color="#6b7265" style={{ position: 'absolute', left: 12 }} />
                <input
                  required
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit OTP from email"
                  className="addr-input"
                  style={{ paddingLeft: 36, width: '100%', letterSpacing: 4, fontWeight: 700 }}
                />
              </div>
            </label>
          )}

          {mode === 'login' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setInfoMsg('');
                  setOtpSent(false);
                  setMode('otp');
                }}
                style={{ background: 'transparent', border: 'none', color: '#795548', fontWeight: 700, cursor: 'pointer' }}
              >
                Login with Email OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setInfoMsg('');
                  setMode('forgot');
                }}
                style={{ background: 'transparent', border: 'none', color: '#673b11', fontWeight: 700, cursor: 'pointer' }}
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="add-cart-btn"
            style={{
              marginTop: 4,
              padding: '11px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: 14,
            }}
          >
            {mode === 'register' ? <UserPlus size={16} /> : <LogIn size={16} />}
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login with Email'
                : mode === 'register'
                  ? otpSent
                    ? 'Verify OTP & Register'
                    : 'Send OTP to Email'
                  : mode === 'otp'
                    ? otpSent
                      ? 'Verify OTP & Login'
                      : 'Send OTP to Inbox'
                    : mode === 'forgot'
                      ? 'Send Password Reset Link'
                      : 'Save New Password'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {mode !== 'login' && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setInfoMsg('');
                setOtpSent(false);
                setMode('login');
              }}
              style={{ background: 'transparent', border: 'none', color: '#795548', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Back to Email Login
            </button>
          )}
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setInfoMsg('');
                setOtpSent(false);
                setMode('register');
              }}
              style={{ background: 'transparent', border: 'none', color: '#795548', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', textDecoration: 'underline' }}
            >
              New to Organic Bandi? Register New Account
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            marginTop: 12,
            fontSize: 11.5,
            color: '#795548',
            fontWeight: 600,
          }}
        >
          <ShieldCheck size={14} /> 100% Secure &amp; Private Login
        </div>
      </div>
    </div>
  );
}
