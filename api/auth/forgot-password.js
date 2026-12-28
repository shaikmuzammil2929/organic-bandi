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
    const origin = String(req.body?.origin || 'https://organic-bandi.vercel.app').replace(/\/$/, '');
    if (!email || !email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid email is required' });
    }

    const resetToken = signToken(
      { email, type: 'reset', exp: Date.now() + 20 * 60 * 1000 },
      smtpPass
    );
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
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5dec8; border-radius: 14px; padding: 24px; background: #fffdf5;">
          <h2 style="color: #2f6915; margin-top: 0;">Password Reset Request</h2>
          <p style="color: #4e2609; font-size: 14px;">Click the button below to set a new password for <strong>${email}</strong>:</p>
          <div style="text-align: center; margin: 22px 0;">
            <a href="${resetLink}" style="display: inline-block; background: #2f6915; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 24px; border-radius: 999px; font-size: 14px;">
              Reset Password
            </a>
          </div>
          <p style="color: #6b7265; font-size: 12px;">Or copy this link:<br/><a href="${resetLink}">${resetLink}</a></p>
          <p style="color: #6b7265; font-size: 12px;">This link expires in 20 minutes.</p>
        </div>
      `,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
