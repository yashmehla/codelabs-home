const crypto = require('crypto');

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

function getEnvAdminSecret() {
  const raw = process.env.ADMIN_SECRET_KEY;
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^["']|["']$/g, '');
}

function getSessionSigningKey() {
  const explicit = typeof process.env.SESSION_SECRET === 'string'
    ? process.env.SESSION_SECRET.trim().replace(/^["']|["']$/g, '')
    : '';
  if (explicit) return explicit;
  const adminKey = getEnvAdminSecret();
  if (!adminKey) return '';
  return crypto.createHash('sha256').update(`codelabs-home-session:${adminKey}`).digest('hex');
}

function safeCompareSecret(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const bufA = crypto.createHash('sha256').update(a).digest();
  const bufB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || !password || password.length > MAX_PASSWORD_LENGTH) {
    return false;
  }
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function signSessionToken(payload) {
  const secret = getSessionSigningKey();
  if (!secret) {
    throw new Error('Server misconfiguration: ADMIN_SECRET_KEY is not configured.');
  }
  const data = {
    userId: payload.userId,
    username: payload.username,
    isSuperuser: Boolean(payload.isSuperuser),
    tv: typeof payload.tokenVersion === 'number' ? payload.tokenVersion : 0,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token) {
  if (typeof token !== 'string') return null;
  const secret = getSessionSigningKey();
  if (!secret) return null;

  const raw = token.trim();
  const parts = raw.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  if (!safeCompareSecret(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    if (typeof parsed.userId !== 'string' || !parsed.userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

module.exports = {
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  getEnvAdminSecret,
  getSessionSigningKey,
  safeCompareSecret,
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken
};
