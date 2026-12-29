import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';

const AWS_REGION = process.env.AWS_REGION || 'ap-south-2';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026';
const AUTH_KEY = 'store/admin-auth.json';
const DEFAULT_PASSCODE = process.env.ADMIN_PASSCODE || 'organicbandi@2026';
const SECRET = process.env.AUTH_SECRET || 'organic-bandi-admin-secret-2026';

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

function hashPasscode(pass) {
  return crypto.createHmac('sha256', SECRET).update(String(pass || '')).digest('hex');
}

function signAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const s3 = getS3Client();
  const { action = 'verify', passcode, currentPasscode, newPasscode } = req.body || {};

  try {
    const stored = await readStoredAuth(s3);
    const activeHash = stored?.passcodeHash || hashPasscode(DEFAULT_PASSCODE);

    if (action === 'verify') {
      if (!passcode || hashPasscode(passcode) !== activeHash) {
        return res.status(401).json({ ok: false, error: 'Invalid admin passcode' });
      }
      return res.status(200).json({ ok: true, token: signAdminToken() });
    }

    if (action === 'change') {
      if (!currentPasscode || hashPasscode(currentPasscode) !== activeHash) {
        return res.status(401).json({ ok: false, error: 'Current passcode is incorrect' });
      }
      if (!newPasscode || String(newPasscode).trim().length < 4) {
        return res.status(400).json({ ok: false, error: 'New passcode must be at least 4 characters' });
      }
      if (!s3) {
        return res.status(503).json({
          ok: false,
          error: 'AWS S3 credentials not configured in Vercel to persist passcode change',
        });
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

    return res.status(400).json({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
