export function sanitizeUrl(value, { allowMailto = false, allowRelative = true } = {}) {
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (!raw) return '';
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
