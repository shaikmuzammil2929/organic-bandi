import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import Razorpay from 'razorpay';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');
const DIST_DIR = path.join(__dirname, '..', 'dist');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

// AWS S3 Client
const AWS_REGION = process.env.AWS_REGION || 'ap-south-2';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026';
const s3Client =
  process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? new S3Client({
        region: AWS_REGION,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      })
    : null;

// Razorpay Client
const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

// Shiprocket Token Cache
let shiprocketToken = null;
let shiprocketTokenExp = 0;

async function getShiprocketToken() {
  if (shiprocketToken && Date.now() < shiprocketTokenExp) {
    return shiprocketToken;
  }
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    throw new Error('Shiprocket credentials not configured');
  }
  const res = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data.message || 'Shiprocket login failed');
  }
  shiprocketToken = data.token;
  shiprocketTokenExp = Date.now() + 8 * 24 * 60 * 60 * 1000;
  return shiprocketToken;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    s3Configured: Boolean(s3Client),
    razorpayConfigured: Boolean(razorpay),
    shiprocketConfigured: Boolean(process.env.SHIPROCKET_EMAIL),
  });
});

// Live Store Read/Write (persisted to data.json)
app.get('/api/store', (_req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return res.json({ data: null });
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return res.json({ data: JSON.parse(raw) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/store', async (req, res) => {
  try {
    const existing = fs.existsSync(DATA_FILE)
      ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))
      : {};
    const body = req.body || {};
    const merged = {
      ...existing,
      ...(Array.isArray(body.products) ? { products: body.products } : {}),
      ...(Array.isArray(body.categories) ? { categories: body.categories } : {}),
      ...(Array.isArray(body.orders) ? { orders: body.orders } : {}),
      ...(Array.isArray(body.customers) ? { customers: body.customers } : {}),
      ...(Array.isArray(body.payments) ? { payments: body.payments } : {}),
      ...(Array.isArray(body.users) ? { users: body.users } : {}),
      updatedAt: Date.now(),
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(merged, null, 2));
    if (s3Client) {
      await s3Client.send(
        new PutObjectCommand({
          Bucket: AWS_S3_BUCKET,
          Key: 'store/live-store.json',
          Body: JSON.stringify(merged),
          ContentType: 'application/json',
          CacheControl: 'no-cache, no-store, must-revalidate',
        })
      );
    }
    return res.json({ ok: true, data: merged });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// AWS S3 Image Upload (accepts base64 dataUrl)
app.post('/api/s3/upload', async (req, res) => {
  try {
    if (!s3Client) {
      return res.status(500).json({ error: 'AWS S3 not configured' });
    }
    const { dataUrl, filename = `img-${Date.now()}.png`, folder = 'uploads' } = req.body;
    if (!dataUrl || !dataUrl.includes('base64,')) {
      return res.status(400).json({ error: 'Invalid base64 image' });
    }
    const [meta, base64Data] = dataUrl.split('base64,');
    const contentType = meta.replace('data:', '').replace(';', '') || 'image/png';
    const buffer = Buffer.from(base64Data, 'base64');
    const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `${folder}/${Date.now()}-${cleanName}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: AWS_S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      })
    );

    const url = `https://${AWS_S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${key}`;
    return res.json({ ok: true, key, url });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Razorpay: Create Order
app.post('/api/razorpay/order', async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(500).json({ error: 'Razorpay not configured' });
    }
    const amountInRupees = Number(req.body.amount || 1);
    const receipt = req.body.receipt || `OB_${Date.now()}`;
    const order = await razorpay.orders.create({
      amount: Math.round(amountInRupees * 100),
      currency: 'INR',
      receipt,
    });
    return res.json({
      ok: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Razorpay: Verify Payment Signature
app.post('/api/razorpay/verify', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected === razorpay_signature) {
      return res.json({ ok: true, verified: true });
    }
    return res.status(400).json({ ok: false, verified: false, error: 'Signature mismatch' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Shiprocket: Create Adhoc Order
app.post('/api/shiprocket/create-order', async (req, res) => {
  try {
    const token = await getShiprocketToken();
    const {
      orderId,
      customerName = 'Organic Bandi Customer',
      phone = '9876543210',
      email = 'customer@organicbandi.in',
      address = 'Tellapur, Hyderabad',
      city = 'Hyderabad',
      pincode = '502032',
      state = 'Telangana',
      items = [],
      subTotal = 100,
      paymentMethod = 'Prepaid',
    } = req.body;

    const cleanPhone = String(phone).replace(/\D/g, '').slice(-10) || '9876543210';
    const payload = {
      order_id: orderId || `OB-${Date.now()}`,
      order_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      pickup_location: 'Primary',
      billing_customer_name: customerName,
      billing_last_name: '',
      billing_address: address,
      billing_city: city,
      billing_pincode: pincode,
      billing_state: state,
      billing_country: 'India',
      billing_email: email,
      billing_phone: cleanPhone,
      shipping_is_billing: true,
      order_items: (items.length ? items : [{ name: 'Organic Produce', sku: 'OB-01', units: 1, selling_price: subTotal }]).map(
        (it, i) => ({
          name: it.name || 'Organic Item',
          sku: it.id || `OB-${i + 1}`,
          units: Number(it.qty || it.units || 1),
          selling_price: Number(it.price || it.selling_price || 100),
        })
      ),
      payment_method: paymentMethod,
      sub_total: Number(subTotal),
      length: 20,
      breadth: 15,
      height: 10,
      weight: 0.5,
    };

    const srRes = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const srData = await srRes.json();
    return res.status(srRes.ok ? 200 : 400).json({ ok: srRes.ok, data: srData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Shiprocket: Track Shipment by Order ID
app.get('/api/shiprocket/track/:orderId', async (req, res) => {
  try {
    const token = await getShiprocketToken();
    const srRes = await fetch(
      `https://apiv2.shiprocket.in/v1/external/courier/track?order_id=${encodeURIComponent(req.params.orderId)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const srData = await srRes.json();
    return res.json({ ok: srRes.ok, data: srData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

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

app.post('/api/auth/send-otp', async (req, res) => {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const purpose = String(req.body?.purpose || 'Verification');
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpToken = signSmtpToken({ email, otp, exp: Date.now() + 10 * 60 * 1000 }, smtpPass);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: true,
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: `"Organic Bandi" <${smtpUser}>`,
      to: email,
      subject: `Your Organic Bandi ${purpose} OTP: ${otp}`,
      html: `<h2>Organic Bandi — ${purpose}</h2><p>Your OTP is <strong>${otp}</strong> (valid 10 mins).</p>`,
    });
    return res.json({ ok: true, otpToken });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  const { email, otp, otpToken } = req.body || {};
  const payload = verifySmtpToken(otpToken, smtpPass);
  if (!payload || Date.now() > payload.exp || payload.email !== String(email || '').trim().toLowerCase() || payload.otp !== String(otp || '').trim()) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired OTP' });
  }
  return res.json({ ok: true, verified: true });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const origin = String(req.body?.origin || 'https://organic-bandi.vercel.app').replace(/\/$/, '');
    const resetToken = signSmtpToken({ email, type: 'reset', exp: Date.now() + 20 * 60 * 1000 }, smtpPass);
    const resetLink = `${origin}/?resetToken=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(email)}`;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: true,
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: `"Organic Bandi" <${smtpUser}>`,
      to: email,
      subject: 'Reset Your Organic Bandi Password',
      html: `<h2>Password Reset</h2><p>Click to reset your password: <a href="${resetLink}">${resetLink}</a></p>`,
    });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/reset-password', (req, res) => {
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpPass) return res.status(503).json({ ok: false, error: 'SMTP not configured' });
  const { resetToken, newPassword } = req.body || {};
  const payload = verifySmtpToken(resetToken, smtpPass);
  if (!payload || payload.type !== 'reset' || Date.now() > payload.exp) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired reset link' });
  }
  const existing = fs.existsSync(DATA_FILE) ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) : {};
  const users = Array.isArray(existing.users) ? existing.users : [];
  const idx = users.findIndex((u) => u.email === payload.email);
  if (idx >= 0) users[idx] = { ...users[idx], password: String(newPassword) };
  else users.push({ name: payload.email.split('@')[0], email: payload.email, password: String(newPassword) });
  fs.writeFileSync(DATA_FILE, JSON.stringify({ ...existing, users, updatedAt: Date.now() }, null, 2));
  return res.json({ ok: true, email: payload.email });
});

// Serve built Vite frontend if dist/ exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => {
  console.log(`Organic Bandi API server listening on port ${PORT}`);
});
