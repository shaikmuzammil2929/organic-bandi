import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';

const AWS_REGION = process.env.AWS_REGION || 'ap-south-2';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026';
const STORE_KEY = 'store/live-store.json';
const AUTH_KEY = 'store/admin-auth.json';
const DEFAULT_PASSCODE = process.env.ADMIN_PASSCODE || 'organicbandi@2026';
const AUTH_SECRET = process.env.AUTH_SECRET || 'organic-bandi-admin-secret-2026';

function hashPasscode(pass) {
  return crypto.createHmac('sha256', AUTH_SECRET).update(String(pass || '')).digest('hex');
}

function signAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

async function readStoredAuth(s3) {
  if (!s3) return null;
  try {
    const out = await s3.send(new GetObjectCommand({ Bucket: AWS_S3_BUCKET, Key: AUTH_KEY }));
    const text = await out.Body.transformToString();
    return JSON.parse(text) || null;
  } catch {
    return null;
  }
}

function getS3Client() {
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    return null;
  }
  return new S3Client({
    region: AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

async function readExistingStore(s3) {
  try {
    const out = await s3.send(new GetObjectCommand({ Bucket: AWS_S3_BUCKET, Key: STORE_KEY }));
    const text = await out.Body.transformToString();
    return JSON.parse(text) || {};
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const s3 = getS3Client();

  if (req.method === 'GET') {
    if (!s3) {
      try {
        const pubRes = await fetch(
          `https://${AWS_S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${STORE_KEY}?t=${Date.now()}`
        );
        if (pubRes.ok) {
          const data = await pubRes.json();
          return res.status(200).json({ data, cloudConfigured: false });
        }
      } catch {
        /* ignore */
      }
      return res.status(200).json({ data: null, cloudConfigured: false });
    }
    const data = await readExistingStore(s3);
    return res.status(200).json({ data: Object.keys(data).length ? data : null, cloudConfigured: true });
  }

  if (req.method === 'POST') {
    const body = req.body || {};

    if (body.adminAuthAction) {
      const { adminAuthAction, passcode, currentPasscode, newPasscode } = body;
      try {
        const stored = await readStoredAuth(s3);
        const activeHash = stored?.passcodeHash || hashPasscode(DEFAULT_PASSCODE);
        if (adminAuthAction === 'verify') {
          if (!passcode || hashPasscode(passcode) !== activeHash) {
            return res.status(401).json({ ok: false, error: 'Invalid admin passcode' });
          }
          return res.status(200).json({ ok: true, token: signAdminToken() });
        }
        if (adminAuthAction === 'change') {
          if (!currentPasscode || hashPasscode(currentPasscode) !== activeHash) {
            return res.status(401).json({ ok: false, error: 'Current passcode is incorrect' });
          }
          if (!newPasscode || String(newPasscode).trim().length < 4) {
            return res.status(400).json({ ok: false, error: 'New passcode must be at least 4 characters' });
          }
          if (!s3) {
            return res.status(503).json({ ok: false, error: 'AWS S3 credentials not configured in Vercel' });
          }
          const nextHash = hashPasscode(String(newPasscode).trim());
          await s3.send(
            new PutObjectCommand({
              Bucket: AWS_S3_BUCKET,
              Key: AUTH_KEY,
              Body: JSON.stringify({ passcodeHash: nextHash, updatedAt: new Date().toISOString() }),
              ContentType: 'application/json',
              CacheControl: 'no-store',
            })
          );
          return res.status(200).json({ ok: true, token: signAdminToken(), message: 'Admin passcode updated' });
        }
      } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
      }
    }

    if (!s3) {
      return res.status(503).json({
        ok: false,
        needsEnvVars: true,
        error: 'AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY not set in Vercel Environment Variables',
      });
    }
    try {
      const existing = await readExistingStore(s3);
      const merged = {
        ...existing,
        ...(Array.isArray(body.products) ? { products: body.products } : {}),
        ...(Array.isArray(body.categories) ? { categories: body.categories } : {}),
        ...(Array.isArray(body.orders) ? { orders: body.orders } : {}),
        ...(Array.isArray(body.customers) ? { customers: body.customers } : {}),
        ...(Array.isArray(body.payments) ? { payments: body.payments } : {}),
        ...(Array.isArray(body.users) ? { users: body.users } : {}),
        ...(Array.isArray(body.coupons) ? { coupons: body.coupons } : {}),
        ...(Array.isArray(body.reviews) ? { reviews: body.reviews } : {}),
        ...(Array.isArray(body.supportTickets) ? { supportTickets: body.supportTickets } : {}),
        ...(Array.isArray(body.cateringMenu) ? { cateringMenu: body.cateringMenu } : {}),
        ...(Array.isArray(body.cateringRequests) ? { cateringRequests: body.cateringRequests } : {}),
        ...(Array.isArray(body.staffList) ? { staffList: body.staffList } : {}),
        ...(body.websiteSettings && typeof body.websiteSettings === 'object' ? { websiteSettings: body.websiteSettings } : {}),
        ...(Array.isArray(body.auditLogs) ? { auditLogs: body.auditLogs.slice(0, 200) } : {}),
        updatedAt: Date.now(),
      };
      await s3.send(
        new PutObjectCommand({
          Bucket: AWS_S3_BUCKET,
          Key: STORE_KEY,
          Body: JSON.stringify(merged),
          ContentType: 'application/json',
          CacheControl: 'no-cache, no-store, must-revalidate',
        })
      );
      return res.status(200).json({ ok: true, data: merged });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
