import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

const AWS_REGION = process.env.AWS_REGION || 'ap-south-2';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026';
const STORE_KEY = 'store/live-store.json';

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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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
          return res.status(200).json({ data });
        }
      } catch {
        /* ignore */
      }
      return res.status(200).json({ data: null });
    }
    try {
      const out = await s3.send(new GetObjectCommand({ Bucket: AWS_S3_BUCKET, Key: STORE_KEY }));
      const text = await out.Body.transformToString();
      return res.status(200).json({ data: JSON.parse(text) });
    } catch {
      return res.status(200).json({ data: null });
    }
  }

  if (req.method === 'POST') {
    if (!s3) {
      return res.status(503).json({
        ok: false,
        error: 'AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY not set in Vercel Environment Variables',
      });
    }
    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: AWS_S3_BUCKET,
          Key: STORE_KEY,
          Body: JSON.stringify(req.body || {}),
          ContentType: 'application/json',
          CacheControl: 'no-cache, no-store, must-revalidate',
        })
      );
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
