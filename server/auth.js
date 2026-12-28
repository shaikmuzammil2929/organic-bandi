import crypto from 'crypto';

const AUTH_SECRET = process.env.AUTH_SECRET || process.env.SMTP_PASS || 'organic-bandi-ec2-auth-secret-2026';

export function hashPassword(password) {
  if (!password) return '';
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored) return true;
  if (!stored.includes(':')) return password === stored;
  const [salt, key] = stored.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

export function signAuthToken(payload, ttlMs = 7 * 24 * 60 * 60 * 1000) {
  const body = { ...payload, exp: Date.now() + ttlMs };
  const b64 = Buffer.from(JSON.stringify(body)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

export function verifyAuthToken(token) {
  if (!token) return null;
  const clean = String(token).replace(/^Bearer\s+/i, '').trim();
  const [b64, sig] = clean.split('.');
  if (!b64 || !sig) return null;
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(b64).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, 'base64url').toString('utf-8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function requireCustomerAuth(req, res, next) {
  const token = req.headers.authorization || req.query.token;
  const user = verifyAuthToken(token);
  if (!user || (user.role !== 'customer' && user.role !== 'admin')) {
    return res.status(401).json({ ok: false, error: 'Authentication required' });
  }
  req.authUser = user;
  return next();
}

export function requireAdminAuth(req, res, next) {
  const token = req.headers.authorization || req.query.token;
  const user = verifyAuthToken(token);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ ok: false, error: 'Admin authorization required' });
  }
  req.authUser = user;
  return next();
}
