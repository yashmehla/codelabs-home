const dns = require('dns');
const net = require('net');
const crypto = require('crypto');

const DEFAULT_SITE_ORIGIN = 'https://thecodelabs.org';

const STATIC_ALLOWED_ORIGINS = new Set([
  'https://thecodelabs.org',
  'https://www.thecodelabs.org',
  'https://apply.thecodelabs.org',
  'https://codelabs.mxhl.in',
  'https://apply.codelabs.mxhl.in',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
]);

const PREVIEW_ORIGIN_REGEX = /^https:\/\/codelabs(-home)?(-[a-z0-9-]+)?\.vercel\.app$/i;

function cleanString(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function clampInt(value, { min = 1, max = 100, fallback = 10 } = {}) {
  const n = Number.parseInt(typeof value === 'string' || typeof value === 'number' ? String(value) : '', 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function sanitizeUrl(value, { allowMailto = false, allowRelative = true, maxLen = 1000 } = {}) {
  if (typeof value !== 'string') return '';
  const raw = value.trim().slice(0, maxLen);
  if (!raw) return '';

  // Reject ASCII control characters that browsers strip inside URL schemes
  if (/[\u0000-\u001f\u007f]/.test(raw)) return '';

  if (allowRelative && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    const proto = parsed.protocol.toLowerCase();
    if (proto === 'https:' || proto === 'http:') return raw;
    if (allowMailto && proto === 'mailto:') return raw;
  } catch {
    return '';
  }

  return '';
}

const ALLOWED_SSR_TAGS = new Set([
  'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
  'blockquote', 'pre', 'code', 'hr', 'a', 'img',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'div'
]);

function sanitizeArticleHtml(raw) {
  if (typeof raw !== 'string') return '';
  // Drop dangerous container elements along with their body content
  let cleaned = raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|form|noscript|textarea|title)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|form|noscript|meta|link|base)\b[^>]*\/?>/gi, '');

  // Strictly rebuild tags from allowlist with safe attributes only
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)(\s[^>]*)?\/?>/g, (full, tagRaw, attrRaw = '') => {
    const tag = tagRaw.toLowerCase();
    if (!ALLOWED_SSR_TAGS.has(tag)) return '';
    if (full.startsWith('</')) {
      return `</${tag}>`;
    }
    if (tag === 'br' || tag === 'hr') return `<${tag}>`;

    if (tag === 'a') {
      const hrefMatch = attrRaw.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      const hrefVal = hrefMatch ? (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '') : '';
      const safeHref = sanitizeUrl(hrefVal, { allowMailto: true, allowRelative: true });
      if (!safeHref) return '<a>';
      const isExt = /^https?:\/\//i.test(safeHref);
      return isExt
        ? `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">`
        : `<a href="${escapeHtml(safeHref)}">`;
    }

    if (tag === 'img') {
      const srcMatch = attrRaw.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      const altMatch = attrRaw.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      const srcVal = srcMatch ? (srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? '') : '';
      const safeSrc = sanitizeUrl(srcVal, { allowMailto: false, allowRelative: true });
      if (!safeSrc) return '';
      const altVal = altMatch ? (altMatch[1] ?? altMatch[2] ?? altMatch[3] ?? '') : '';
      return `<img src="${escapeHtml(safeSrc)}" alt="${escapeHtml(altVal)}" style="max-width:100%;height:auto;" />`;
    }

    return `<${tag}>`;
  });

  return cleaned;
}

function safeDecodeURIComponent(value) {
  if (typeof value !== 'string') return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
}

function getSafeErrorMessage(err, fallback = 'Internal server error.') {
  if (err && typeof err.statusCode === 'number' && err.statusCode < 500) {
    return err.message || fallback;
  }
  return fallback;
}

function getTrustedSiteOrigin() {
  const raw = cleanString(process.env.PUBLIC_SITE_URL, 300);
  const safe = sanitizeUrl(raw, { allowMailto: false, allowRelative: false });
  if (safe) {
    return safe.replace(/\/$/, '');
  }
  return DEFAULT_SITE_ORIGIN;
}

function getClientIp(req) {
  const realIp = cleanString(req.headers?.['x-real-ip'], 100);
  if (realIp) return realIp;
  const vercelFwd = cleanString(req.headers?.['x-vercel-forwarded-for'], 200);
  if (vercelFwd) return vercelFwd.split(',')[0].trim();
  const fwd = cleanString(req.headers?.['x-forwarded-for'], 200);
  if (fwd) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function createRateLimiter({ windowMs, max, maxKeys = 5000 }) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    if (hits.size >= maxKeys) {
      for (const [k, v] of hits.entries()) {
        if (now - v.windowStart > windowMs) hits.delete(k);
      }
      if (hits.size >= maxKeys) {
        const oldestKey = hits.keys().next().value;
        if (oldestKey !== undefined) hits.delete(oldestKey);
      }
    }
    const entry = hits.get(key);
    if (!entry || now - entry.windowStart > windowMs) {
      hits.set(key, { count: 1, windowStart: now });
      return true;
    }
    if (entry.count >= max) return false;
    entry.count += 1;
    return true;
  };
}

function isAllowedCorsOrigin(origin) {
  if (!origin) return true;
  if (STATIC_ALLOWED_ORIGINS.has(origin)) return true;
  if (PREVIEW_ORIGIN_REGEX.test(origin)) return true;
  const extra = cleanString(process.env.ALLOWED_ORIGINS, 1000);
  if (extra) {
    const allowed = extra.split(',').map((o) => o.trim()).filter(Boolean);
    if (allowed.includes(origin)) return true;
  }
  return false;
}

function applySecurityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

function isPrivateOrLocalIp(ip) {
  if (!ip) return true;
  const version = net.isIP(ip);
  if (version === 4) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('::ffff:')) return isPrivateOrLocalIp(lower.slice(7));
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
    if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true;
    if (lower.startsWith('ff')) return true;
    return false;
  }
  return true;
}

async function assertSafePublicHttpsUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error('Invalid URL.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS URLs are permitted for remote avatar migration.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw new Error('Blocked remote host.');
  }
  if (net.isIP(hostname)) {
    if (isPrivateOrLocalIp(hostname)) {
      throw new Error('Blocked private or loopback IP address.');
    }
    return parsed.toString();
  }
  const addresses = await dns.promises.lookup(hostname, { all: true });
  if (!Array.isArray(addresses) || addresses.length === 0) {
    throw new Error('Unable to resolve remote host.');
  }
  for (const addr of addresses) {
    if (isPrivateOrLocalIp(addr.address)) {
      throw new Error('Remote host resolves to a blocked private or loopback IP address.');
    }
  }
  return parsed.toString();
}

function hashSecret(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest();
}

module.exports = {
  DEFAULT_SITE_ORIGIN,
  cleanString,
  clampInt,
  escapeHtml,
  escapeXml,
  escapeJsonLd,
  sanitizeUrl,
  sanitizeArticleHtml,
  safeDecodeURIComponent,
  getSafeErrorMessage,
  getTrustedSiteOrigin,
  getClientIp,
  createRateLimiter,
  isAllowedCorsOrigin,
  applySecurityHeaders,
  isPrivateOrLocalIp,
  assertSafePublicHttpsUrl,
  hashSecret
};
