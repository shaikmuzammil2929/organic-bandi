import crypto from 'crypto';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

const AWS_REGION = process.env.AWS_REGION || 'ap-south-2';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026';
const STORE_KEY = 'store/live-store.json';

function verifySignedToken(token, secret) {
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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!smtpPass) {
    return res.status(503).json({ ok: false, error: 'SMTP_PASS not configured' });
  }

  const { resetToken, newPassword } = req.body || {};
  const payload = verifySignedToken(resetToken, smtpPass);
  if (!payload || payload.type !== 'reset') {
    return res.status(400).json({ ok: false, error: 'Invalid or tampered reset link.' });
  }
  if (Date.now() > payload.exp) {
    return res.status(400).json({ ok: false, error: 'Reset link expired. Request a new one.' });
  }
  if (!newPassword || String(newPassword).length < 4) {
    return res.status(400).json({ ok: false, error: 'Password must be at least 4 characters.' });
  }

  // Also update password in S3 live-store users if AWS is configured
  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    try {
      const s3 = new S3Client({
        region: AWS_REGION,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      });
      let existing = {};
      try {
        const out = await s3.send(new GetObjectCommand({ Bucket: AWS_S3_BUCKET, Key: STORE_KEY }));
        existing = JSON.parse(await out.Body.transformToString()) || {};
      } catch {
        existing = {};
      }
      const users = Array.isArray(existing.users) ? existing.users : [];
      const idx = users.findIndex((u) => u.email === payload.email);
      if (idx >= 0) {
        users[idx] = { ...users[idx], password: String(newPassword) };
      } else {
        users.push({ name: payload.email.split('@')[0], email: payload.email, password: String(newPassword) });
      }
      await s3.send(
        new PutObjectCommand({
          Bucket: AWS_S3_BUCKET,
          Key: STORE_KEY,
          Body: JSON.stringify({ ...existing, users, updatedAt: Date.now() }),
          ContentType: 'application/json',
          CacheControl: 'no-cache, no-store, must-revalidate',
        })
      );
    } catch {
      /* continue so local update still succeeds */
    }
  }

  return res.status(200).json({ ok: true, email: payload.email });
}
