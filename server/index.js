import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Razorpay from 'razorpay';
import nodemailer from 'nodemailer';
import { db, withTransaction, backupDatabase } from './db.js';
import { uploadBase64ToS3, getSignedS3Url, deleteS3Object } from './s3.js';
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
  verifyAuthToken,
  requireCustomerAuth,
  requireAdminAuth,
} from './auth.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, '..', 'dist');
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'organicbandi@2026';

const app = express();
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '15mb' }));

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
});

// Authenticated Socket.IO rooms (admin vs customer:<id>)
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    socket.data.user = { role: 'guest' };
    return next();
  }
  const user = verifyAuthToken(token);
  if (!user) {
    return next(new Error('Invalid socket auth token'));
  }
  socket.data.user = user;
  return next();
});

io.on('connection', (socket) => {
  const user = socket.data.user;
  if (user?.role === 'admin') {
    socket.join('admin');
  } else if (user?.role === 'customer' && user.customerId) {
    socket.join(`customer:${user.customerId}`);
  }
});

// Razorpay & Shiprocket setup
const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

let shiprocketToken = null;
let shiprocketTokenExp = 0;

async function getShiprocketToken() {
  if (shiprocketToken && Date.now() < shiprocketTokenExp) return shiprocketToken;
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) throw new Error('Shiprocket credentials not configured');
  const res = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) throw new Error(data.message || 'Shiprocket login failed');
  shiprocketToken = data.token;
  shiprocketTokenExp = Date.now() + 8 * 24 * 60 * 60 * 1000;
  return shiprocketToken;
}

function signSmtpToken(payload, secret) {
  const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifySmtpToken(token, secret) {
  const [b64, sig] = String(token || '').split('.');
  if (!b64 || !sig) return null;
  const expected = crypto.createHmac('sha256', secret).update(b64).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(b64, 'base64url').toString('utf-8'));
  } catch {
    return null;
  }
}

function serializeCustomer(row) {
  if (!row) return null;
  const agg = db
    .prepare('SELECT COUNT(*) as cnt, COALESCE(SUM(total_amount), 0) as spent, MAX(created_at) as last_order FROM orders WHERE customer_id = ?')
    .get(row.id);
  const cnt = Number(agg?.cnt || 0);
  const spent = Number(agg?.spent || 0);
  return {
    id: row.id,
    title: row.full_name,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || '',
    address: row.address || '',
    image: row.avatar_url || '/images/avatar-priya.jpg',
    avatar: row.avatar_url || '/images/avatar-priya.jpg',
    orders: cnt,
    spent: `₹${spent.toLocaleString('en-IN')}`,
    spentAmount: spent,
    type: cnt >= 3 ? 'Loyal' : cnt >= 1 ? 'Returning' : row.customer_type || 'New',
    active: Boolean(row.active),
    lastOrder: agg?.last_order || row.updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serializeOrder(orderRow) {
  if (!orderRow) return null;
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(orderRow.id);
  const history = db
    .prepare('SELECT * FROM order_status_history WHERE order_id = ? ORDER BY id DESC')
    .all(orderRow.id);
  const customer = db
    .prepare('SELECT id, full_name, phone, email FROM customers WHERE id = ?')
    .get(orderRow.customer_id);
  return {
    id: orderRow.id,
    customerId: orderRow.customer_id,
    customer: customer?.full_name || orderRow.customer_name,
    customerCurrentPhone: customer?.phone || orderRow.customer_phone_at_order,
    deliveryPhone: orderRow.delivery_phone || orderRow.customer_phone_at_order,
    phone: customer?.phone || orderRow.delivery_phone || '',
    email: customer?.email || '',
    location: orderRow.delivery_address,
    deliveryAddress: orderRow.delivery_address,
    amount: Number(orderRow.total_amount),
    total: `₹${Number(orderRow.total_amount).toLocaleString('en-IN')}`,
    payment: orderRow.payment_method,
    paymentStatus: orderRow.payment_status,
    razorpayPaymentId: orderRow.razorpay_payment_id,
    status: orderRow.order_status,
    shiprocketId: orderRow.shiprocket_id,
    awbCode: orderRow.awb_code || '',
    courierName: orderRow.courier_name || '',
    shipmentStatus: orderRow.shipment_status || '',
    trackingUrl: orderRow.tracking_url || '',
    shippingCharges: Number(orderRow.shipping_charges || 0),
    invoiceS3Key: orderRow.invoice_s3_key,
    date: orderRow.created_at,
    createdAt: orderRow.created_at,
    updatedAt: orderRow.updated_at,
    items: items.map((it) => ({
      id: it.product_id,
      name: it.product_name,
      image: it.product_image,
      weight: it.weight,
      price: Number(it.unit_price),
      qty: Number(it.quantity),
      lineTotal: Number(it.line_total),
    })),
    mainImage: items[0]?.product_image || '/images/prod-brown-rice.jpg',
    thumbs: items.slice(1, 4).map((i) => i.product_image),
    extraCount: Math.max(0, items.length - 4),
    subtitle: `(${items.reduce((s, i) => s + Number(i.quantity), 0)} Items)`,
    actionLabel: 'Order Details',
    actionIcon: 'clock',
    history,
  };
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function logAudit(actor, action, entityType, entityId = '', details = {}) {
  try {
    db.prepare(
      'INSERT INTO audit_logs (actor, action, entity_type, entity_id, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(actor, action, entityType, String(entityId || ''), JSON.stringify(details), new Date().toISOString());
  } catch {
    /* non-fatal */
  }
}

function serializeProduct(row) {
  const images = safeJsonParse(row.images_json, []);
  const variants = safeJsonParse(row.variants_json, []);
  return {
    id: row.id,
    name: row.name,
    sku: row.sku || row.id.toUpperCase(),
    weight: row.weight,
    price: Number(row.price),
    mrp: Number(row.mrp || row.price),
    discount: row.discount,
    category: row.category_id,
    subcategory: row.subcategory || '',
    brand: row.brand || 'Organic Bandi',
    description: row.description || '',
    subFilter: row.sub_filter || 'All',
    popularRank: Number(row.popular_rank ?? 99),
    featured: Boolean(row.featured),
    active: Boolean(row.active),
    stock: row.stock !== undefined && row.stock !== null ? Number(row.stock) : 50,
    unit: row.unit || 'kg',
    variants,
    organicCertification: row.organic_certification || '',
    manufacturerDetails: row.manufacturer_details || '',
    image: row.image_url,
    images: images.length ? images : [row.image_url],
    gallery: images.length ? images : [row.image_url],
  };
}

function serializeCategory(row) {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description || '',
    icon: row.icon || 'leaf',
    parentId: row.parent_id || '',
    displayOrder: Number(row.display_order || 0),
    slug: row.slug || row.id,
    image: row.image_url,
    active: Boolean(row.active),
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: 'sqlite',
    s3Bucket: process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026',
    razorpayConfigured: Boolean(razorpay),
    shiprocketConfigured: Boolean(process.env.SHIPROCKET_EMAIL),
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    connectedSockets: io.engine.clientsCount,
    timestamp: new Date().toISOString(),
  });
});

// Public Storefront Catalog
app.get('/api/products', (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY popular_rank ASC, updated_at DESC').all();
  res.json({ ok: true, products: rows.map(serializeProduct) });
});

app.get('/api/categories', (_req, res) => {
  const rows = db.prepare('SELECT * FROM categories ORDER BY rowid ASC').all();
  res.json({ ok: true, categories: rows.map(serializeCategory) });
});

// SMTP OTP & Password Reset
app.post('/api/auth/send-otp', async (req, res) => {
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!smtpUser || !smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const purpose = String(req.body?.purpose || 'Verification');
    if (!email || !email.includes('@')) return res.status(400).json({ ok: false, error: 'Valid email is required' });
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpToken = signSmtpToken({ email, otp, exp: Date.now() + 10 * 60 * 1000 }, smtpPass);
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: `"Organic Bandi" <${smtpUser}>`,
      to: email,
      subject: `Your Organic Bandi ${purpose} OTP: ${otp}`,
      html: `<h2>Organic Bandi — ${purpose}</h2><p>Your OTP is <strong>${otp}</strong> (valid 10 minutes).</p>`,
    });
    return res.json({ ok: true, otpToken });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  const { email, otp, otpToken } = req.body || {};
  const payload = verifySmtpToken(otpToken, smtpPass);
  if (
    !payload ||
    Date.now() > payload.exp ||
    payload.email !== String(email || '').trim().toLowerCase() ||
    payload.otp !== String(otp || '').trim()
  ) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired OTP' });
  }
  return res.json({ ok: true, verified: true });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!smtpUser || !smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const origin = String(req.body?.origin || 'https://organicbandi.com').replace(/\/$/, '');
    const resetToken = signSmtpToken({ email, type: 'reset', exp: Date.now() + 20 * 60 * 1000 }, smtpPass);
    const resetLink = `${origin}/?resetToken=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(email)}`;
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: `"Organic Bandi" <${smtpUser}>`,
      to: email,
      subject: 'Reset Your Organic Bandi Password',
      html: `<h2>Password Reset</h2><p>Click to set a new password: <a href="${resetLink}">${resetLink}</a></p>`,
    });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/reset-password', (req, res) => {
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  const { resetToken, newPassword } = req.body || {};
  const payload = verifySmtpToken(resetToken, smtpPass);
  if (!payload || payload.type !== 'reset' || Date.now() > payload.exp) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired reset link' });
  }
  if (!newPassword || String(newPassword).length < 4) {
    return res.status(400).json({ ok: false, error: 'Password must be at least 4 characters' });
  }
  const now = new Date().toISOString();
  const pwHash = hashPassword(newPassword);
  const existing = db.prepare('SELECT * FROM customers WHERE email = ?').get(payload.email);
  if (existing) {
    db.prepare('UPDATE customers SET password_hash = ?, updated_at = ? WHERE id = ?').run(pwHash, now, existing.id);
  } else {
    const id = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
    db.prepare(
      'INSERT INTO customers (id, full_name, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, payload.email.split('@')[0], payload.email, pwHash, now, now);
  }
  return res.json({ ok: true, email: payload.email });
});

// Customer Registration, Login & Google Auth (Persistent SQLite + Live Events)
app.post('/api/auth/register', (req, res) => {
  const { fullName, email, password, phone = '', address = '' } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@') || !password) {
    return res.status(400).json({ ok: false, error: 'Valid email and password are required' });
  }
  const existing = db.prepare('SELECT * FROM customers WHERE email = ?').get(cleanEmail);
  if (existing) {
    return res.status(409).json({ ok: false, error: 'Email already registered. Please login.' });
  }
  const now = new Date().toISOString();
  const id = `CUST-${Date.now().toString().slice(-6)}`;
  db.prepare(
    `INSERT INTO customers (id, full_name, email, phone, password_hash, address, customer_type, active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'New', 1, ?, ?)`
  ).run(id, (fullName || cleanEmail.split('@')[0]).trim(), cleanEmail, phone.trim(), hashPassword(password), address.trim(), now, now);

  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
  const customer = serializeCustomer(row);
  const token = signAuthToken({ role: 'customer', customerId: id, email: cleanEmail });

  io.to('admin').emit('customer:created', customer);
  return res.status(201).json({ ok: true, token, customer, addresses: [], orders: [] });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    return res.status(400).json({ ok: false, error: 'Email and password are required' });
  }
  let row = db.prepare('SELECT * FROM customers WHERE email = ?').get(cleanEmail);
  if (!row) {
    return res.status(401).json({ ok: false, error: 'No account found with this email. Please register first.' });
  }
  if (row.password_hash && !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ ok: false, error: 'Incorrect password.' });
  }
  const customer = serializeCustomer(row);
  const addresses = db.prepare('SELECT * FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC, created_at DESC').all(row.id);
  const orders = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(row.id).map(serializeOrder);
  const token = signAuthToken({ role: 'customer', customerId: row.id, email: cleanEmail });
  return res.json({ ok: true, token, customer, addresses, orders });
});

app.post('/api/auth/google', (req, res) => {
  const { name, email, avatar } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return res.status(400).json({ ok: false, error: 'Valid Google email is required' });
  }
  const now = new Date().toISOString();
  let row = db.prepare('SELECT * FROM customers WHERE email = ?').get(cleanEmail);
  let isNew = false;
  if (!row) {
    isNew = true;
    const id = `CUST-${Date.now().toString().slice(-6)}`;
    db.prepare(
      `INSERT INTO customers (id, full_name, email, avatar_url, customer_type, active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'New', 1, ?, ?)`
    ).run(id, name || cleanEmail.split('@')[0], cleanEmail, avatar || '/images/avatar-priya.jpg', now, now);
    row = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
  } else {
    db.prepare('UPDATE customers SET full_name = ?, avatar_url = ?, updated_at = ? WHERE id = ?').run(
      name || row.full_name,
      avatar || row.avatar_url,
      now,
      row.id
    );
    row = db.prepare('SELECT * FROM customers WHERE id = ?').get(row.id);
  }
  const customer = serializeCustomer(row);
  const addresses = db.prepare('SELECT * FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC, created_at DESC').all(row.id);
  const orders = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(row.id).map(serializeOrder);
  const token = signAuthToken({ role: 'customer', customerId: row.id, email: cleanEmail });

  io.to('admin').emit(isNew ? 'customer:created' : 'customer:updated', customer);
  return res.json({ ok: true, token, customer, addresses, orders });
});

// Authenticated Customer Profile & Address Endpoints
app.get('/api/customer/me', requireCustomerAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.authUser.customerId);
  if (!row) return res.status(404).json({ ok: false, error: 'Customer not found' });
  const addresses = db.prepare('SELECT * FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC, created_at DESC').all(row.id);
  const orders = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(row.id).map(serializeOrder);
  return res.json({ ok: true, customer: serializeCustomer(row), addresses, orders });
});

app.put('/api/customer/me', requireCustomerAuth, (req, res) => {
  const { fullName, phone, address, avatar } = req.body || {};
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.authUser.customerId);
  if (!row) return res.status(404).json({ ok: false, error: 'Customer not found' });
  const now = new Date().toISOString();
  db.prepare(
    'UPDATE customers SET full_name = ?, phone = ?, address = ?, avatar_url = ?, updated_at = ? WHERE id = ?'
  ).run(
    fullName !== undefined ? String(fullName).trim() : row.full_name,
    phone !== undefined ? String(phone).trim() : row.phone,
    address !== undefined ? String(address).trim() : row.address,
    avatar !== undefined ? String(avatar) : row.avatar_url,
    now,
    row.id
  );
  const updated = serializeCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(row.id));
  io.to('admin').emit('customer:updated', updated);
  io.to(`customer:${row.id}`).emit('customer:updated', updated);
  return res.json({ ok: true, customer: updated });
});

app.post('/api/customer/addresses', requireCustomerAuth, (req, res) => {
  const { id, label = 'Home', address, isDefault = true } = req.body || {};
  if (!address || !String(address).trim()) {
    return res.status(400).json({ ok: false, error: 'Address is required' });
  }
  const cid = req.authUser.customerId;
  const now = new Date().toISOString();
  const addrId = id || `addr-${Date.now()}`;
  withTransaction(() => {
    if (isDefault) {
      db.prepare('UPDATE customer_addresses SET is_default = 0 WHERE customer_id = ?').run(cid);
      db.prepare('UPDATE customers SET address = ?, updated_at = ? WHERE id = ?').run(String(address).trim(), now, cid);
    }
    const existing = db.prepare('SELECT id FROM customer_addresses WHERE id = ? AND customer_id = ?').get(addrId, cid);
    if (existing) {
      db.prepare('UPDATE customer_addresses SET label = ?, address = ?, is_default = ? WHERE id = ?').run(
        label,
        String(address).trim(),
        isDefault ? 1 : 0,
        addrId
      );
    } else {
      db.prepare(
        'INSERT INTO customer_addresses (id, customer_id, label, address, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(addrId, cid, label, String(address).trim(), isDefault ? 1 : 0, now);
    }
  });
  const addresses = db.prepare('SELECT * FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC, created_at DESC').all(cid);
  const updatedCustomer = serializeCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(cid));
  io.to('admin').emit('customer:updated', updatedCustomer);
  return res.json({ ok: true, addresses, customer: updatedCustomer });
});

app.delete('/api/customer/addresses/:id', requireCustomerAuth, (req, res) => {
  const cid = req.authUser.customerId;
  db.prepare('DELETE FROM customer_addresses WHERE id = ? AND customer_id = ?').run(req.params.id, cid);
  const addresses = db.prepare('SELECT * FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC, created_at DESC').all(cid);
  return res.json({ ok: true, addresses });
});

app.get('/api/customer/orders', requireCustomerAuth, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC')
    .all(req.authUser.customerId)
    .map(serializeOrder);
  return res.json({ ok: true, orders });
});

// Transactional Customer Order Placement (Duplicate Prevention + Real-Time Sync)
app.post('/api/orders', requireCustomerAuth, (req, res) => {
  const cid = req.authUser.customerId;
  const customerRow = db.prepare('SELECT * FROM customers WHERE id = ?').get(cid);
  if (!customerRow) return res.status(404).json({ ok: false, error: 'Customer account not found' });

  const {
    items = [],
    deliveryAddress,
    deliveryPhone,
    paymentMethod = 'COD',
    razorpayPaymentId = '',
    idempotencyKey,
  } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ ok: false, error: 'Order must contain at least one item' });
  }
  if (!deliveryAddress || !String(deliveryAddress).trim()) {
    return res.status(400).json({ ok: false, error: 'Delivery address is required' });
  }

  if (idempotencyKey) {
    const dup = db.prepare('SELECT * FROM orders WHERE idempotency_key = ?').get(String(idempotencyKey));
    if (dup) {
      return res.status(200).json({ ok: true, duplicate: true, order: serializeOrder(dup) });
    }
  }

  try {
    const createdOrder = withTransaction(() => {
      let computedTotal = 0;
      const validatedItems = items.map((it) => {
        const qty = Math.max(1, Number(it.qty || 1));
        const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(String(it.id || ''));
        const unitPrice = prod ? Number(prod.price) : Math.max(1, Number(it.price || 0));
        const lineTotal = unitPrice * qty;
        computedTotal += lineTotal;
        return {
          productId: prod?.id || String(it.id || `item-${Date.now()}`),
          productName: prod?.name || String(it.name || 'Organic Item'),
          productImage: prod?.image_url || String(it.image || '/images/prod-brown-rice.jpg'),
          weight: String(it.weight || prod?.weight || ''),
          unitPrice,
          qty,
          lineTotal,
        };
      });

      const orderId = `OB${Math.floor(10000 + Math.random() * 89999)}`;
      const now = new Date().toISOString();
      const payStatus = paymentMethod === 'COD' ? 'Pending' : 'Paid';
      const txnId = razorpayPaymentId || (paymentMethod === 'COD' ? `COD_${Date.now()}` : `PAY_${Date.now()}`);

      db.prepare(
        `INSERT INTO orders
         (id, customer_id, customer_name, customer_phone_at_order, delivery_phone, delivery_address, total_amount, payment_method, payment_status, razorpay_payment_id, order_status, idempotency_key, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)`
      ).run(
        orderId,
        cid,
        customerRow.full_name,
        customerRow.phone || '',
        deliveryPhone || customerRow.phone || '',
        String(deliveryAddress).trim(),
        computedTotal,
        paymentMethod,
        payStatus,
        txnId,
        idempotencyKey ? String(idempotencyKey) : null,
        now,
        now
      );

      const insItem = db.prepare(
        `INSERT INTO order_items (order_id, product_id, product_name, product_image, weight, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const decStock = db.prepare('UPDATE products SET stock = MAX(0, COALESCE(stock, 50) - ?), updated_at = ? WHERE id = ?');
      for (const vi of validatedItems) {
        insItem.run(orderId, vi.productId, vi.productName, vi.productImage, vi.weight, vi.unitPrice, vi.qty, vi.lineTotal);
        decStock.run(vi.qty, now, vi.productId);
      }
      logAudit(customerRow.email, 'order:created', 'order', orderId, { total: computedTotal, itemsCount: validatedItems.length });

      const payId = `PAY-${Date.now()}`;
      db.prepare(
        `INSERT INTO payments (id, order_id, customer_id, txn_id, amount, method, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(payId, orderId, cid, txnId, computedTotal, paymentMethod, payStatus, now);

      db.prepare(
        `INSERT INTO order_status_history (order_id, status, note, changed_by, created_at)
         VALUES (?, 'Pending', 'Order placed by customer', ?, ?)`
      ).run(orderId, customerRow.email, now);

      db.prepare(
        `INSERT INTO notifications (audience, title, message, created_at)
         VALUES ('admin', 'New Order Received', ?, ?)`
      ).run(`Order #${orderId} placed by ${customerRow.full_name} for ₹${computedTotal}`, now);

      return serializeOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId));
    });

    const updatedCustomer = serializeCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(cid));
    io.to('admin').emit('order:created', createdOrder);
    io.to('admin').emit('customer:updated', updatedCustomer);
    io.to('admin').emit('payment:updated', { orderId: createdOrder.id, amount: createdOrder.amount, status: createdOrder.paymentStatus });
    io.to(`customer:${cid}`).emit('order:created', createdOrder);

    return res.status(201).json({ ok: true, order: createdOrder });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Admin Authentication & Protected Admin Routes
function getStoredAdminPassHash() {
  try {
    const row = db.prepare("SELECT value_json FROM website_settings WHERE key = 'admin_passcode_hash'").get();
    if (row?.value_json) return JSON.parse(row.value_json);
  } catch { /* ignore */ }
  return null;
}

app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body || {};
  const storedHash = getStoredAdminPassHash();
  const valid = storedHash
    ? crypto.createHash('sha256').update(String(passcode || '')).digest('hex') === storedHash
    : passcode === ADMIN_PASSCODE;
  if (!valid) {
    return res.status(401).json({ ok: false, error: 'Invalid admin passcode' });
  }
  const token = signAuthToken({ role: 'admin', email: 'admin@organicbandi.in' });
  return res.json({ ok: true, token });
});

app.post('/api/admin/change-passcode', requireAdminAuth, (req, res) => {
  const { currentPasscode, newPasscode } = req.body || {};
  const storedHash = getStoredAdminPassHash();
  const validCurrent = storedHash
    ? crypto.createHash('sha256').update(String(currentPasscode || '')).digest('hex') === storedHash
    : currentPasscode === ADMIN_PASSCODE;
  if (!validCurrent) {
    return res.status(401).json({ ok: false, error: 'Current passcode is incorrect' });
  }
  if (!newPasscode || String(newPasscode).trim().length < 4) {
    return res.status(400).json({ ok: false, error: 'New passcode must be at least 4 characters' });
  }
  const nextHash = crypto.createHash('sha256').update(String(newPasscode).trim()).digest('hex');
  db.prepare('INSERT OR REPLACE INTO website_settings (key, value_json, updated_at) VALUES (?, ?, ?)').run(
    'admin_passcode_hash',
    JSON.stringify(nextHash),
    new Date().toISOString()
  );
  logAudit('admin', 'admin:passcode_changed', 'admin', 'passcode', {});
  const token = signAuthToken({ role: 'admin', email: 'admin@organicbandi.in' });
  return res.json({ ok: true, token, message: 'Admin passcode updated' });
});

app.get('/api/admin/dashboard', requireAdminAuth, (_req, res) => {
  const totalCustomers = db.prepare('SELECT COUNT(*) as c FROM customers').get().c;
  const totalOrders = db.prepare('SELECT COUNT(*) as c FROM orders').get().c;
  const pendingOrders = db.prepare("SELECT COUNT(*) as c FROM orders WHERE order_status = 'Pending'").get().c;
  const processingOrders = db.prepare("SELECT COUNT(*) as c FROM orders WHERE order_status IN ('Processing', 'Packed', 'Out for Delivery')").get().c;
  const deliveredOrders = db.prepare("SELECT COUNT(*) as c FROM orders WHERE order_status = 'Delivered'").get().c;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(total_amount), 0) as s FROM orders WHERE order_status != 'Cancelled'").get().s;
  const recentOrders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 8').all().map(serializeOrder);
  const recentCustomers = db.prepare('SELECT * FROM customers ORDER BY created_at DESC LIMIT 8').all().map(serializeCustomer);
  const notifications = db.prepare("SELECT * FROM notifications WHERE audience = 'admin' ORDER BY id DESC LIMIT 15").all();
  res.json({
    ok: true,
    stats: { totalCustomers, totalOrders, pendingOrders, processingOrders, deliveredOrders, totalRevenue },
    recentOrders,
    recentCustomers,
    notifications,
  });
});

app.get('/api/admin/orders', requireAdminAuth, (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all().map(serializeOrder);
  res.json({ ok: true, orders });
});

app.patch('/api/admin/orders/:id/status', requireAdminAuth, (req, res) => {
  const { status, note = '' } = req.body || {};
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ ok: false, error: 'Order not found' });
  const now = new Date().toISOString();
  withTransaction(() => {
    const shouldRestore = (status === 'Cancelled' || status === 'Returned') && !existing.stock_restored;
    if (shouldRestore) {
      const oItems = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(existing.id);
      const incStock = db.prepare('UPDATE products SET stock = COALESCE(stock, 0) + ?, updated_at = ? WHERE id = ?');
      for (const oi of oItems) {
        incStock.run(Number(oi.quantity || 1), now, oi.product_id);
      }
      db.prepare('UPDATE orders SET order_status = ?, stock_restored = 1, updated_at = ? WHERE id = ?').run(status, now, existing.id);
    } else {
      db.prepare('UPDATE orders SET order_status = ?, updated_at = ? WHERE id = ?').run(status, now, existing.id);
    }
    db.prepare(
      'INSERT INTO order_status_history (order_id, status, note, changed_by, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(existing.id, status, note || `Status changed to ${status}`, 'admin', now);
    logAudit('admin', 'order:status_changed', 'order', existing.id, { status });
  });
  const updated = serializeOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(existing.id));
  io.to('admin').emit('order:status_changed', updated);
  io.to('admin').emit('order:updated', updated);
  io.to(`customer:${existing.customer_id}`).emit('order:status_changed', updated);
  io.to(`customer:${existing.customer_id}`).emit('order:updated', updated);
  return res.json({ ok: true, order: updated });
});

app.delete('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
  db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
  io.to('admin').emit('order:updated', { deletedId: req.params.id });
  res.json({ ok: true });
});

app.get('/api/admin/customers', requireAdminAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all();
  res.json({ ok: true, customers: rows.map(serializeCustomer) });
});

app.get('/api/admin/customers/:id', requireAdminAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ ok: false, error: 'Customer not found' });
  const addresses = db.prepare('SELECT * FROM customer_addresses WHERE customer_id = ?').all(row.id);
  const orders = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(row.id).map(serializeOrder);
  return res.json({ ok: true, customer: serializeCustomer(row), addresses, orders });
});

app.patch('/api/admin/customers/:id', requireAdminAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ ok: false, error: 'Customer not found' });
  const { fullName, phone, address, active } = req.body || {};
  const now = new Date().toISOString();
  db.prepare('UPDATE customers SET full_name = ?, phone = ?, address = ?, active = ?, updated_at = ? WHERE id = ?').run(
    fullName ?? row.full_name,
    phone ?? row.phone,
    address ?? row.address,
    active !== undefined ? (active ? 1 : 0) : row.active,
    now,
    row.id
  );
  const updated = serializeCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(row.id));
  io.to('admin').emit('customer:updated', updated);
  io.to(`customer:${row.id}`).emit('customer:updated', updated);
  return res.json({ ok: true, customer: updated });
});

app.get('/api/admin/payments', requireAdminAuth, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.*, c.full_name as customer_name FROM payments p
       LEFT JOIN customers c ON c.id = p.customer_id
       ORDER BY p.created_at DESC`
    )
    .all();
  res.json({
    ok: true,
    payments: rows.map((r) => ({
      id: r.id,
      orderId: r.order_id,
      txnId: r.txn_id,
      customer: r.customer_name || 'Customer',
      amount: Number(r.amount),
      method: r.method,
      status: r.status,
      screenshotS3Key: r.screenshot_s3_key,
      date: r.created_at,
    })),
  });
});

// Admin Products & Categories CRUD
app.post('/api/admin/products', requireAdminAuth, (req, res) => {
  const {
    id,
    name,
    sku = '',
    weight = '',
    price,
    mrp,
    category = 'groceries',
    subcategory = '',
    brand = 'Organic Bandi',
    description = '',
    image = '/images/prod-brown-rice.jpg',
    images = [],
    stock = 50,
    unit = 'kg',
    variants = [],
    organicCertification = 'NPOP / FSSAI Certified Organic',
    manufacturerDetails = 'Organic Bandi Farms, Hyderabad',
    active = true,
  } = req.body || {};
  if (!name || price === undefined) return res.status(400).json({ ok: false, error: 'Name and price required' });
  const pid = id || `prod-${Date.now()}`;
  const now = new Date().toISOString();
  const parsedPrice = Number(price);
  const parsedMrp = mrp ? Number(mrp) : Math.round(parsedPrice * 1.15);
  const discountPct = parsedMrp > parsedPrice ? `${Math.round(((parsedMrp - parsedPrice) / parsedMrp) * 100)}% OFF` : '';
  const imgs = Array.isArray(images) && images.length ? images : [image];
  db.prepare(
    `INSERT INTO products
     (id, name, sku, weight, price, mrp, discount, category_id, subcategory, brand, description, sub_filter, popular_rank, featured, active, stock, unit, variants_json, organic_certification, manufacturer_details, image_url, images_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'All', 0, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    pid,
    name,
    sku || pid.toUpperCase(),
    weight,
    parsedPrice,
    parsedMrp,
    discountPct,
    category,
    subcategory,
    brand,
    description,
    active ? 1 : 0,
    Number(stock),
    unit,
    JSON.stringify(Array.isArray(variants) ? variants : []),
    organicCertification,
    manufacturerDetails,
    imgs[0],
    JSON.stringify(imgs),
    now
  );
  logAudit('admin', 'product:created', 'product', pid, { name, price: parsedPrice });
  const prod = serializeProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(pid));
  io.emit('product:updated', { action: 'created', product: prod });
  res.status(201).json({ ok: true, product: prod });
});

app.put('/api/admin/products/:id', requireAdminAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ ok: false, error: 'Product not found' });
  const {
    name,
    sku,
    weight,
    price,
    mrp,
    category,
    subcategory,
    brand,
    description,
    image,
    images,
    stock,
    unit,
    variants,
    organicCertification,
    manufacturerDetails,
    active,
  } = req.body || {};
  const now = new Date().toISOString();
  const nextPrice = price !== undefined ? Number(price) : Number(row.price);
  const nextMrp = mrp !== undefined ? Number(mrp) : Number(row.mrp || nextPrice);
  const nextDiscount = nextMrp > nextPrice ? `${Math.round(((nextMrp - nextPrice) / nextMrp) * 100)}% OFF` : row.discount;
  const nextImages = Array.isArray(images) && images.length ? images : safeJsonParse(row.images_json, [row.image_url]);
  db.prepare(
    `UPDATE products SET name = ?, sku = ?, weight = ?, price = ?, mrp = ?, discount = ?, category_id = ?, subcategory = ?, brand = ?, description = ?, stock = ?, unit = ?, variants_json = ?, organic_certification = ?, manufacturer_details = ?, image_url = ?, images_json = ?, active = ?, updated_at = ? WHERE id = ?`
  ).run(
    name ?? row.name,
    sku ?? row.sku,
    weight ?? row.weight,
    nextPrice,
    nextMrp,
    nextDiscount,
    category ?? row.category_id,
    subcategory ?? row.subcategory,
    brand ?? row.brand,
    description ?? row.description,
    stock !== undefined ? Number(stock) : row.stock,
    unit ?? row.unit,
    variants !== undefined ? JSON.stringify(variants) : row.variants_json,
    organicCertification ?? row.organic_certification,
    manufacturerDetails ?? row.manufacturer_details,
    image ?? nextImages[0] ?? row.image_url,
    JSON.stringify(nextImages),
    active !== undefined ? (active ? 1 : 0) : row.active,
    now,
    row.id
  );
  logAudit('admin', 'product:updated', 'product', row.id, { name: name ?? row.name });
  const prod = serializeProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(row.id));
  io.emit('product:updated', { action: 'updated', product: prod });
  res.json({ ok: true, product: prod });
});

app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  logAudit('admin', 'product:deleted', 'product', req.params.id, {});
  io.emit('product:updated', { action: 'deleted', id: req.params.id });
  res.json({ ok: true });
});

app.post('/api/admin/categories', requireAdminAuth, (req, res) => {
  const {
    id,
    title,
    subtitle = '',
    description = '',
    icon = 'leaf',
    parentId = '',
    displayOrder = 0,
    slug = '',
    image = '/images/cat-groceries.jpg',
    active = true,
  } = req.body || {};
  if (!title) return res.status(400).json({ ok: false, error: 'Category title required' });
  const cid = id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const now = new Date().toISOString();
  db.prepare(
    'INSERT OR REPLACE INTO categories (id, title, subtitle, description, icon, parent_id, display_order, slug, image_url, active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    cid,
    title,
    subtitle,
    description,
    icon,
    parentId,
    Number(displayOrder || 0),
    slug || cid,
    image,
    active ? 1 : 0,
    now
  );
  logAudit('admin', 'category:saved', 'category', cid, { title });
  const cat = serializeCategory(db.prepare('SELECT * FROM categories WHERE id = ?').get(cid));
  io.emit('product:updated', { action: 'category_updated', category: cat });
  res.status(201).json({ ok: true, category: cat });
});

app.delete('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  logAudit('admin', 'category:deleted', 'category', req.params.id, {});
  io.emit('product:updated', { action: 'category_deleted', id: req.params.id });
  res.json({ ok: true });
});

app.get('/api/apsdm/status', (_req, res) => {
  const configured = Boolean(process.env.APSDM_API_URL && process.env.APSDM_API_KEY);
  res.json({
    ok: configured,
    configured,
    status: configured ? 'configured' : 'not_configured',
    missing: configured ? [] : ['APSDM_API_URL', 'APSDM_API_KEY', 'APSDM_API_DOCUMENTATION'],
  });
});

app.get('/api/admin/audit-logs', requireAdminAuth, (_req, res) => {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100').all();
  res.json({ ok: true, logs });
});

app.post('/api/admin/backup', requireAdminAuth, async (_req, res) => {
  try {
    const dest = await backupDatabase();
    res.json({ ok: true, backupFile: path.basename(dest) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// AWS S3 Upload, Signed URL & Delete
app.post('/api/s3/upload', async (req, res) => {
  try {
    const { dataUrl, filename, folder = 'uploads', isPrivate = false } = req.body || {};
    const result = await uploadBase64ToS3({ dataUrl, filename, folder, isPrivate });
    return res.json({ ok: true, ...result });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/s3/signed-url', requireCustomerAuth, async (req, res) => {
  try {
    const key = String(req.query.key || '');
    if (!key) return res.status(400).json({ ok: false, error: 'S3 key is required' });
    const url = await getSignedS3Url(key, 3600);
    return res.json({ ok: true, url });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/s3/object', requireAdminAuth, async (req, res) => {
  try {
    await deleteS3Object(req.body?.key);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Razorpay Order & Verification
app.post('/api/razorpay/order', async (req, res) => {
  try {
    if (!razorpay) return res.status(500).json({ error: 'Razorpay not configured' });
    const order = await razorpay.orders.create({
      amount: Math.round(Number(req.body?.amount || 1) * 100),
      currency: 'INR',
      receipt: req.body?.receipt || `OB_${Date.now()}`,
    });
    return res.json({ ok: true, orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/razorpay/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  if (expected === razorpay_signature) return res.json({ ok: true, verified: true });
  return res.status(400).json({ ok: false, verified: false, error: 'Signature mismatch' });
});

// Shiprocket Order & Tracking
app.post('/api/shiprocket/create-order', requireAdminAuth, async (req, res) => {
  try {
    const token = await getShiprocketToken();
    const { orderId, customerName, phone, address, items = [], subTotal = 100 } = req.body || {};
    const cleanPhone = String(phone || '9876543210').replace(/\D/g, '').slice(-10) || '9876543210';
    const srRes = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        order_id: orderId || `OB-${Date.now()}`,
        order_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        pickup_location: 'Primary',
        billing_customer_name: customerName || 'Customer',
        billing_last_name: '',
        billing_address: address || 'Hyderabad',
        billing_city: 'Hyderabad',
        billing_pincode: '502032',
        billing_state: 'Telangana',
        billing_country: 'India',
        billing_email: 'customer@organicbandi.in',
        billing_phone: cleanPhone,
        shipping_is_billing: true,
        order_items: (items.length ? items : [{ name: 'Organic Produce', id: 'OB-1', qty: 1, price: subTotal }]).map((it, i) => ({
          name: it.name || 'Organic Item',
          sku: it.id || `OB-${i + 1}`,
          units: Number(it.qty || 1),
          selling_price: Number(it.price || 100),
        })),
        payment_method: 'Prepaid',
        sub_total: Number(subTotal),
        length: 20,
        breadth: 15,
        height: 10,
        weight: 0.5,
      }),
    });
    const srData = await srRes.json();
    if (srRes.ok && orderId) {
      db.prepare('UPDATE orders SET shiprocket_id = ?, order_status = ? WHERE id = ?').run(
        String(srData.shipment_id || `SR-${Date.now()}`),
        'Out for Delivery',
        orderId
      );
    }
    return res.status(srRes.ok ? 200 : 400).json({ ok: srRes.ok, data: srData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/shiprocket/actions', requireAdminAuth, async (req, res) => {
  try {
    const { action, ...payload } = req.body || {};
    if (!action) return res.status(400).json({ ok: false, error: 'action is required' });
    const token = await getShiprocketToken();
    const srFetch = async (srPath, opts = {}) => {
      const r = await fetch(`https://apiv2.shiprocket.in/v1/external${srPath}`, {
        ...opts,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
      });
      const data = await r.json().catch(() => ({}));
      return { ok: r.ok, data };
    };

    if (action === 'pickup-locations') {
      const out = await srFetch('/settings/company/pickup');
      return res.status(out.ok ? 200 : 400).json(out);
    }
    if (action === 'serviceability') {
      const qs = new URLSearchParams({
        pickup_postcode: String(payload.pickup_postcode || '502032'),
        delivery_postcode: String(payload.delivery_postcode || '500001'),
        weight: String(payload.weight || 0.5),
        cod: String(payload.cod || 0),
      });
      const out = await srFetch(`/courier/serviceability/?${qs.toString()}`);
      return res.status(out.ok ? 200 : 400).json(out);
    }
    if (action === 'create-order') {
      if (payload.orderId) {
        const existing = db.prepare('SELECT shiprocket_id FROM orders WHERE id = ?').get(payload.orderId);
        if (existing?.shiprocket_id) {
          return res.json({ ok: true, duplicatePrevented: true, data: { shipment_id: existing.shiprocket_id } });
        }
      }
      const cleanPhone = String(payload.phone || '9876543210').replace(/\D/g, '').slice(-10) || '9876543210';
      const items = Array.isArray(payload.items) && payload.items.length
        ? payload.items
        : [{ name: 'Organic Produce', id: 'OB-1', qty: 1, price: payload.subTotal || 100 }];
      const out = await srFetch('/orders/create/adhoc', {
        method: 'POST',
        body: JSON.stringify({
          order_id: payload.orderId || `OB-${Date.now()}`,
          order_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          pickup_location: payload.pickupLocation || 'Primary',
          billing_customer_name: payload.customerName || 'Customer',
          billing_last_name: '',
          billing_address: payload.address || 'Hyderabad',
          billing_city: payload.city || 'Hyderabad',
          billing_pincode: payload.pincode || '502032',
          billing_state: payload.state || 'Telangana',
          billing_country: 'India',
          billing_email: payload.email || 'customer@organicbandi.in',
          billing_phone: cleanPhone,
          shipping_is_billing: true,
          order_items: items.map((it, i) => ({
            name: it.name || 'Organic Item',
            sku: it.sku || it.id || `OB-${i + 1}`,
            units: Number(it.qty || 1),
            selling_price: Number(it.price || 100),
          })),
          payment_method: payload.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
          sub_total: Number(payload.subTotal || 100),
          length: 20,
          breadth: 15,
          height: 10,
          weight: Number(payload.weight || 0.5),
        }),
      });
      if (out.ok && payload.orderId && out.data?.shipment_id) {
        db.prepare('UPDATE orders SET shiprocket_id = ?, order_status = ?, shipment_status = ?, updated_at = ? WHERE id = ?').run(
          String(out.data.shipment_id),
          'Ready to Ship',
          'Created',
          new Date().toISOString(),
          payload.orderId
        );
      }
      return res.status(out.ok ? 200 : 400).json(out);
    }
    if (action === 'assign-awb') {
      const out = await srFetch('/courier/assign/awb', {
        method: 'POST',
        body: JSON.stringify({ shipment_id: payload.shipmentId, ...(payload.courierId ? { courier_id: payload.courierId } : {}) }),
      });
      if (out.ok && payload.orderId) {
        const awb = out.data?.response?.data?.awb_code || '';
        const courier = out.data?.response?.data?.courier_name || '';
        db.prepare('UPDATE orders SET awb_code = ?, courier_name = ?, shipment_status = ?, order_status = ?, updated_at = ? WHERE id = ?').run(
          awb, courier, 'AWB Assigned', 'Shipped', new Date().toISOString(), payload.orderId
        );
      }
      return res.status(out.ok ? 200 : 400).json(out);
    }
    if (action === 'schedule-pickup') {
      const out = await srFetch('/courier/generate/pickup', {
        method: 'POST',
        body: JSON.stringify({ shipment_id: [payload.shipmentId] }),
      });
      return res.status(out.ok ? 200 : 400).json(out);
    }
    if (action === 'generate-label') {
      const out = await srFetch('/courier/generate/label', {
        method: 'POST',
        body: JSON.stringify({ shipment_id: [payload.shipmentId] }),
      });
      return res.status(out.ok ? 200 : 400).json(out);
    }
    if (action === 'generate-manifest') {
      const out = await srFetch('/manifests/generate', {
        method: 'POST',
        body: JSON.stringify({ shipment_id: [payload.shipmentId] }),
      });
      return res.status(out.ok ? 200 : 400).json(out);
    }
    if (action === 'track') {
      const srPath = payload.awbCode
        ? `/courier/track/awb/${encodeURIComponent(payload.awbCode)}`
        : `/courier/track/shipment/${encodeURIComponent(payload.shipmentId)}`;
      const out = await srFetch(srPath);
      return res.status(out.ok ? 200 : 400).json(out);
    }
    return res.status(400).json({ ok: false, error: `Unknown action: ${action}` });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Serve built Vite frontend if dist/ exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 5000);
httpServer.listen(PORT, () => {
  console.log(`Organic Bandi EC2 Backend (HTTP + Socket.IO + SQLite) running on port ${PORT}`);
});
