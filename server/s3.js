import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const AWS_REGION = process.env.AWS_REGION || 'ap-south-2';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'organic-bandi-assets-2026';

// Prefers EC2 Instance IAM Role automatically via default credential provider chain
// when AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY are not explicitly set.
export function createS3Client() {
  const config = { region: AWS_REGION };
  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    config.credentials = {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    };
  }
  return new S3Client(config);
}

const s3 = createS3Client();

export async function uploadBase64ToS3({ dataUrl, filename, folder = 'uploads', isPrivate = false }) {
  if (!dataUrl || !dataUrl.includes('base64,')) {
    throw new Error('Invalid base64 image or document payload');
  }
  const [meta, base64Data] = dataUrl.split('base64,');
  const contentType = meta.replace('data:', '').replace(';', '') || 'application/octet-stream';
  const buffer = Buffer.from(base64Data, 'base64');
  const cleanName = String(filename || `file-${Date.now()}.png`).replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `${isPrivate ? 'private/' : ''}${folder}/${Date.now()}-${cleanName}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: AWS_S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );

  if (isPrivate) {
    const signedUrl = await getSignedS3Url(key, 3600);
    return { key, url: signedUrl, isPrivate: true };
  }

  return {
    key,
    url: `https://${AWS_S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${key}`,
    isPrivate: false,
  };
}

export async function getSignedS3Url(key, expiresInSeconds = 3600) {
  const cmd = new GetObjectCommand({ Bucket: AWS_S3_BUCKET, Key: key });
  return getSignedUrl(s3, cmd, { expiresIn: expiresInSeconds });
}

export async function deleteS3Object(key) {
  if (!key) return;
  await s3.send(new DeleteObjectCommand({ Bucket: AWS_S3_BUCKET, Key: key }));
}
