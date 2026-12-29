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

  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!smtpUser || !smtpPass) {
    return res.status(503).json({
      ok: false,
      error: 'SMTP_USER / SMTP_PASS not configured in environment variables',
    });
  }

  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const origin = String(req.body?.origin || 'https://organicbandi.com').replace(/\/$/, '');
    if (!email || !email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid email is required' });
    }

    const resetToken = signToken(
      { email, type: 'reset', exp: Date.now() + 20 * 60 * 1000 },
      smtpPass
    );
    const resetLink = `${origin}/?resetToken=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(email)}`;

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"Organic Bandi" <${smtpUser}>`,
      replyTo: smtpUser,
      to: email,
      subject: 'Organic Bandi - Password Reset Instructions',
      headers: {
        'X-Entity-Ref-ID': `ob-reset-${Date.now()}`,
      },
      text: `Hello,\n\nWe received a request to reset the password for your Organic Bandi account (${email}).\n\nOpen this link to set a new password:\n${resetLink}\n\nThis link expires in 20 minutes. If you did not request a password reset, please ignore this email.\n\nThank you,\nOrganic Bandi Support`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #222222; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px;">
          <p style="margin: 0 0 12px; font-size: 16px; font-weight: 700; color: #2f6915;">Organic Bandi</p>
          <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.5;">Hello,</p>
          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.5;">We received a request to reset the password for <strong>${email}</strong>. Click the button below to choose a new password:</p>
          <p style="margin: 0 0 20px;">
            <a href="${resetLink}" style="display: inline-block; background: #2f6915; color: #ffffff; text-decoration: none; font-weight: 600; padding: 11px 22px; border-radius: 8px; font-size: 14px;">
              Set New Password
            </a>
          </p>
          <p style="margin: 0 0 10px; font-size: 13px; color: #555555;">This link expires in 20 minutes. If you did not request this, you can safely ignore this message.</p>
          <p style="margin: 16px 0 0; font-size: 13px; color: #666666;">Regards,<br/>Organic Bandi Support</p>
        </div>
      `,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
