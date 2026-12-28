import nodemailer from 'nodemailer';
import crypto from 'crypto';

function signToken(payload, secret) {
  const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) {
    return res.status(503).json({
      ok: false,
      error: 'SMTP_USER / SMTP_PASS not configured in environment variables',
    });
  }

  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const purpose = String(req.body?.purpose || 'Verification');
    if (!email || !email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid email is required' });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpToken = signToken(
      { email, otp, exp: Date.now() + 10 * 60 * 1000 },
      smtpPass
    );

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
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5dec8; border-radius: 14px; padding: 24px; background: #fffdf5;">
          <h2 style="color: #2f6915; margin-top: 0;">Organic Bandi — ${purpose}</h2>
          <p style="color: #4e2609; font-size: 14px;">Use the one-time password (OTP) below to verify your email:</p>
          <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #1e3312; background: #fffa9c; padding: 14px 20px; border-radius: 10px; text-align: center; margin: 16px 0;">
            ${otp}
          </div>
          <p style="color: #6b7265; font-size: 12px;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
        </div>
      `,
    });

    return res.status(200).json({ ok: true, otpToken });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
