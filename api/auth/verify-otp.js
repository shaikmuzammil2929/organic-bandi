import crypto from 'crypto';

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

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!smtpPass) {
    return res.status(503).json({ ok: false, error: 'SMTP_PASS not configured' });
  }

  const { email, otp, otpToken } = req.body || {};
  const payload = verifySignedToken(otpToken, smtpPass);
  if (!payload) {
    return res.status(400).json({ ok: false, error: 'Invalid OTP session. Please resend OTP.' });
  }
  if (Date.now() > payload.exp) {
    return res.status(400).json({ ok: false, error: 'OTP expired. Please request a new one.' });
  }
  if (
    payload.email !== String(email || '').trim().toLowerCase() ||
    payload.otp !== String(otp || '').trim()
  ) {
    return res.status(400).json({ ok: false, error: 'Incorrect OTP. Please try again.' });
  }

  return res.status(200).json({ ok: true, verified: true });
}
