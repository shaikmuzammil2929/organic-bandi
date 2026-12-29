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
      service: 'gmail',
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"Organic Bandi" <${smtpUser}>`,
      replyTo: smtpUser,
      to: email,
      subject: `Organic Bandi - Your ${purpose} Verification Code`,
      headers: {
        'X-Entity-Ref-ID': `ob-otp-${Date.now()}`,
      },
      text: `Hello,\n\nYour Organic Bandi ${purpose} verification code is: ${otp}\n\nThis code is valid for 10 minutes. If you did not request this, you can safely ignore this email.\n\nThank you,\nOrganic Bandi`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #222222; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px;">
          <p style="margin: 0 0 12px; font-size: 16px; font-weight: 700; color: #2f6915;">Organic Bandi</p>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.5;">Hello,</p>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.5;">Please use the verification code below to complete your ${purpose.toLowerCase()}:</p>
          <p style="margin: 0 0 18px; font-size: 26px; font-weight: 700; letter-spacing: 5px; color: #1e3312; padding: 12px 16px; background: #f4f7f2; border-radius: 8px; display: inline-block;">
            ${otp}
          </p>
          <p style="margin: 0 0 12px; font-size: 13px; color: #555555;">This code expires in 10 minutes. For your security, do not share this code with anyone.</p>
          <p style="margin: 16px 0 0; font-size: 13px; color: #666666;">Regards,<br/>Organic Bandi Support</p>
        </div>
      `,
    });

    return res.status(200).json({ ok: true, otpToken });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
