import { io } from 'socket.io-client';

export const RAZORPAY_TEST_KEY_ID = 'rzp_test_UHNo1kCQIb0FDG';
export const S3_BUCKET_URL = 'https://organic-bandi-assets-2026.s3.ap-south-2.amazonaws.com';

export const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000'
    : '');

export function getCustomerToken() {
  try {
    return localStorage.getItem('organic_bandi_customer_token') || '';
  } catch {
    return '';
  }
}

export function setCustomerToken(token) {
  try {
    if (token) localStorage.setItem('organic_bandi_customer_token', token);
    else localStorage.removeItem('organic_bandi_customer_token');
  } catch { /* ignore */ }
}

export function getAdminToken() {
  try {
    return sessionStorage.getItem('organic_bandi_admin_token') || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (token) sessionStorage.setItem('organic_bandi_admin_token', token);
    else sessionStorage.removeItem('organic_bandi_admin_token');
  } catch { /* ignore */ }
}

async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok && json.ok !== false, status: res.status, ...json };
}

export function connectRealtimeSocket({ token, onStatusChange, onReconnectSync, onEvents }) {
  if (!API_BASE && typeof window !== 'undefined' && window.location.hostname.includes('vercel.app')) {
    onStatusChange?.('polling');
    return () => {};
  }
  const socketUrl = API_BASE || (typeof window !== 'undefined' ? window.location.origin : '');
  const socket = io(socketUrl, {
    auth: { token },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1500,
    transports: ['websocket', 'polling'],
  });

  let hasConnectedOnce = false;

  socket.on('connect', () => {
    onStatusChange?.('connected');
    if (hasConnectedOnce) {
      onReconnectSync?.();
    }
    hasConnectedOnce = true;
  });

  socket.on('disconnect', () => {
    onStatusChange?.('reconnecting');
  });

  socket.on('connect_error', () => {
    onStatusChange?.('offline');
  });

  const eventNames = [
    'customer:created',
    'customer:updated',
    'order:created',
    'order:updated',
    'order:status_changed',
    'payment:updated',
    'product:updated',
  ];

  eventNames.forEach((evt) => {
    socket.on(evt, (payload) => {
      onEvents?.[evt]?.(payload);
    });
  });

  return () => {
    socket.disconnect();
  };
}

// Customer Auth & Profile APIs
export const apiRegisterCustomer = (payload) =>
  apiRequest('/api/auth/register', { method: 'POST', body: payload });

export const apiLoginCustomer = (payload) =>
  apiRequest('/api/auth/login', { method: 'POST', body: payload });

export const apiGoogleAuth = (payload) =>
  apiRequest('/api/auth/google', { method: 'POST', body: payload });

export const apiFetchCustomerMe = () =>
  apiRequest('/api/customer/me', { token: getCustomerToken() });

export const apiUpdateCustomerMe = (payload) =>
  apiRequest('/api/customer/me', { method: 'PUT', body: payload, token: getCustomerToken() });

export const apiSaveCustomerAddress = (payload) =>
  apiRequest('/api/customer/addresses', { method: 'POST', body: payload, token: getCustomerToken() });

export const apiDeleteCustomerAddress = (id) =>
  apiRequest(`/api/customer/addresses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token: getCustomerToken(),
  });

export const apiPlaceOrder = (payload) =>
  apiRequest('/api/orders', { method: 'POST', body: payload, token: getCustomerToken() });

export const apiFetchCatalog = async () => {
  try {
    const [pRes, cRes] = await Promise.all([
      apiRequest('/api/products'),
      apiRequest('/api/categories'),
    ]);
    return {
      products: pRes.ok ? pRes.products : null,
      categories: cRes.ok ? cRes.categories : null,
    };
  } catch {
    return { products: null, categories: null };
  }
};

// Admin Auth & Management APIs
export const apiAdminLogin = (passcode) =>
  apiRequest(API_BASE ? '/api/admin/login' : '/api/admin/passcode', {
    method: 'POST',
    body: API_BASE ? { passcode } : { action: 'verify', passcode },
  });

export const apiAdminChangePasscode = (currentPasscode, newPasscode) =>
  apiRequest(API_BASE ? '/api/admin/change-passcode' : '/api/admin/passcode', {
    method: 'POST',
    body: API_BASE
      ? { currentPasscode, newPasscode }
      : { action: 'change', currentPasscode, newPasscode },
    token: getAdminToken(),
  });

export const apiAdminFetchAll = async () => {
  const token = getAdminToken();
  if (!token) return null;
  const [dash, ords, custs, pays] = await Promise.all([
    apiRequest('/api/admin/dashboard', { token }),
    apiRequest('/api/admin/orders', { token }),
    apiRequest('/api/admin/customers', { token }),
    apiRequest('/api/admin/payments', { token }),
  ]);
  if (!dash.ok) return null;
  return {
    stats: dash.stats,
    notifications: dash.notifications || [],
    orders: ords.ok ? ords.orders : [],
    customers: custs.ok ? custs.customers : [],
    payments: pays.ok ? pays.payments : [],
  };
};

export const apiAdminUpdateOrderStatus = (orderId, status, note = '') =>
  apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: { status, note },
    token: getAdminToken(),
  });

export const apiAdminDeleteOrder = (orderId) =>
  apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
    method: 'DELETE',
    token: getAdminToken(),
  });

export const apiAdminSaveProduct = (product, isEdit = false) =>
  apiRequest(
    isEdit ? `/api/admin/products/${encodeURIComponent(product.id)}` : '/api/admin/products',
    { method: isEdit ? 'PUT' : 'POST', body: product, token: getAdminToken() }
  );

export const apiAdminDeleteProduct = (id) =>
  apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token: getAdminToken(),
  });

export const apiAdminSaveCategory = (cat) =>
  apiRequest('/api/admin/categories', { method: 'POST', body: cat, token: getAdminToken() });

export const apiAdminDeleteCategory = (id) =>
  apiRequest(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token: getAdminToken(),
  });

async function shrinkDataUrlIfNeeded(dataUrl, maxDim = 960) {
  if (!dataUrl || dataUrl.length < 450000 || typeof document === 'undefined') return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

// S3 Upload
export async function uploadImageToS3(
  dataUrl,
  filename = `upload-${Date.now()}.png`,
  folder = 'products',
  isPrivate = false
) {
  const safeDataUrl = await shrinkDataUrlIfNeeded(dataUrl);
  try {
    const res = await fetch(`${API_BASE}/api/s3/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: safeDataUrl, filename, folder, isPrivate }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.url) return json.url;
    }
  } catch {
    /* fallback to dataUrl if offline */
  }
  return safeDataUrl;
}

// Razorpay Test Checkout
export async function openRazorpayPayment({
  amount,
  customerName,
  customerEmail,
  customerPhone,
  description = 'Organic Bandi Order',
  onSuccess,
  onFailure,
}) {
  let orderId = null;
  let keyId = RAZORPAY_TEST_KEY_ID;

  try {
    const res = await fetch(`${API_BASE}/api/razorpay/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount }),
    });
    if (res.ok) {
      const data = await res.json();
      orderId = data.orderId;
      keyId = data.keyId || keyId;
    }
  } catch {
    /* proceed with direct test checkout */
  }

  if (typeof window === 'undefined' || !window.Razorpay) {
    onSuccess?.({
      razorpay_payment_id: `pay_test_${Date.now()}`,
      razorpay_order_id: orderId || `order_test_${Date.now()}`,
      mode: 'test-fallback',
    });
    return;
  }

  const options = {
    key: keyId,
    amount: Math.round(Number(amount) * 100),
    currency: 'INR',
    name: 'Organic Bandi',
    description,
    image: '/images/logo-clean.png',
    ...(orderId ? { order_id: orderId } : {}),
    prefill: {
      name: customerName || 'Organic Bandi Customer',
      email: customerEmail || 'customer@organicbandi.in',
      contact: String(customerPhone || '8179993229').replace(/\D/g, '').slice(-10),
    },
    theme: { color: '#2f6915' },
    handler: async (response) => {
      if (orderId && response.razorpay_signature) {
        try {
          await fetch(`${API_BASE}/api/razorpay/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
        } catch { /* ignore */ }
      }
      onSuccess?.(response);
    },
    modal: {
      ondismiss: () => onFailure?.('Payment cancelled'),
    },
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (resp) => onFailure?.(resp?.error?.description || 'Payment failed'));
    rzp.open();
  } catch {
    onSuccess?.({
      razorpay_payment_id: `pay_test_${Date.now()}`,
      razorpay_order_id: orderId || `order_test_${Date.now()}`,
      mode: 'test-fallback',
    });
  }
}

export async function apiShiprocketAction(action, payload = {}) {
  try {
    const res = await fetch(`${API_BASE}/api/shiprocket/actions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(getAdminToken() ? { Authorization: `Bearer ${getAdminToken()}` } : {}),
      },
      body: JSON.stringify({ action, ...payload }),
    });
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok && json.ok !== false, status: res.status, ...json };
  } catch (err) {
    return { ok: false, error: err.message || 'Shiprocket request failed' };
  }
}

export async function createShiprocketShipment(orderPayload) {
  const res = await apiShiprocketAction('create-order', orderPayload);
  if (res.ok) {
    return {
      ok: true,
      duplicatePrevented: Boolean(res.duplicatePrevented),
      shipmentId: res.data?.shipment_id || orderPayload.existingShipmentId || '',
      srOrderId: res.data?.order_id || '',
      status: res.data?.status || 'NEW',
      data: res.data,
    };
  }
  return { ok: false, error: res.error || res.data?.message || 'Shiprocket API error' };
}

export async function apiFetchHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health?t=${Date.now()}`);
    return await res.json();
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function apiFetchApsdmStatus() {
  try {
    const res = await fetch(`${API_BASE}/api/apsdm/status?t=${Date.now()}`);
    return await res.json();
  } catch (err) {
    return { ok: false, configured: false, status: 'error', error: err.message };
  }
}

export async function fetchServerStore() {
  try {
    const res = await fetch(`${API_BASE}/api/store?t=${Date.now()}`);
    if (res.ok) {
      const json = await res.json();
      if (json.data) return json.data;
    }
  } catch { /* ignore */ }
  return null;
}

export async function saveServerStore(payload) {
  let result = { ok: false };
  try {
    const res = await fetch(`${API_BASE}/api/store`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    result = { ok: res.ok, needsEnvVars: Boolean(json.needsEnvVars), error: json.error };
  } catch { /* ignore */ }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('organic_bandi_sync');
      ch.postMessage({ type: 'STORE_UPDATED', payload });
      ch.close();
    }
  } catch { /* ignore */ }
  return result;
}

export async function sendEmailOtp(email, purpose = 'Account Verification') {
  const res = await fetch(`${API_BASE}/api/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, purpose }),
  });
  return res.json();
}

export async function verifyEmailOtp(email, otp, otpToken) {
  const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, otpToken }),
  });
  return res.json();
}

export async function sendForgotPasswordEmail(email) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://organic-bandi.vercel.app';
  const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, origin }),
  });
  return res.json();
}

export async function resetPasswordWithToken(resetToken, newPassword) {
  const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resetToken, newPassword }),
  });
  return res.json();
}
