import { S3Client, HeadBucketCommand } from '@aws-sdk/client-s3';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const region = process.env.AWS_REGION || 'ap-south-2';
  const bucket = process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026';
  const hasAwsKeys = Boolean(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

  let s3Connected = false;
  let s3Error = null;
  if (hasAwsKeys) {
    try {
      const s3 = new S3Client({
        region,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      });
      await s3.send(new HeadBucketCommand({ Bucket: bucket }));
      s3Connected = true;
    } catch (err) {
      s3Error = err.message;
    }
  }

  return res.status(200).json({
    ok: true,
    timestamp: new Date().toISOString(),
    environment: process.env.VERCEL ? 'vercel-serverless' : 'node',
    services: {
      awsS3: {
        configured: hasAwsKeys,
        connected: s3Connected,
        bucket,
        region,
        ...(s3Error ? { error: s3Error } : {}),
      },
      razorpay: {
        configured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      },
      shiprocket: {
        configured: Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD),
      },
      smtp: {
        configured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
      },
      googleOAuth: {
        configured: Boolean(process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID),
      },
      apsdm: {
        configured: Boolean(process.env.APSDM_API_URL && process.env.APSDM_API_KEY),
      },
    },
  });
}
