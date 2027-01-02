const ALLOWED_FOLDERS = new Set([
  '/CodeLABS/Members',
  '/CodeLABS/Newsroom',
  '/CodeLABS/Showcase'
]);

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif'
]);

const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
const FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{4,120}$/;

const getImageKitKey = () => {
  const rawKey = process.env.IMAGEAPI;
  if (typeof rawKey !== 'string') return '';
  return rawKey.trim().replace(/^["']|["']$/g, '');
};

function validateImagePayload(fileData) {
  if (typeof fileData !== 'string' || !fileData.trim()) {
    const err = new Error('Image data is required.');
    err.statusCode = 400;
    throw err;
  }
  const trimmed = fileData.trim();
  const dataUriMatch = trimmed.match(/^data:([^;]+);base64,(.+)$/s);
  if (dataUriMatch) {
    const mime = dataUriMatch[1].toLowerCase().trim();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
      const err = new Error('Unsupported image type. Allowed: JPEG, PNG, WebP, GIF.');
      err.statusCode = 400;
      throw err;
    }
    const base64Body = dataUriMatch[2].replace(/\s+/g, '');
    const approxBytes = Math.floor((base64Body.length * 3) / 4);
    if (approxBytes === 0 || approxBytes > MAX_UPLOAD_BYTES) {
      const err = new Error('Image exceeds maximum allowed size (6 MB).');
      err.statusCode = 413;
      throw err;
    }
    return trimmed;
  }

  // Raw base64 fallback: enforce valid base64 chars and magic-byte image sniff
  const compact = trimmed.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(compact)) {
    const err = new Error('Invalid base64 image payload.');
    err.statusCode = 400;
    throw err;
  }
  const buf = Buffer.from(compact, 'base64');
  if (buf.length < 4 || buf.length > MAX_UPLOAD_BYTES) {
    const err = new Error('Image exceeds maximum allowed size (6 MB).');
    err.statusCode = buf.length > MAX_UPLOAD_BYTES ? 413 : 400;
    throw err;
  }
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isGif = buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46;
  const isWebp = buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  if (!isJpeg && !isPng && !isGif && !isWebp) {
    const err = new Error('Unsupported image content. Allowed: JPEG, PNG, WebP, GIF.');
    err.statusCode = 400;
    throw err;
  }
  return compact;
}

async function uploadBufferToImageKit(fileData, fileName, imageApiKey, folder = '/CodeLABS/Members') {
  const safeData = validateImagePayload(fileData);
  const safeFileName = String(fileName || `upload-${Date.now()}.jpg`)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
  const targetFolder = ALLOWED_FOLDERS.has(folder) ? folder : '/CodeLABS/Members';

  const formData = new FormData();
  formData.append('file', safeData);
  formData.append('fileName', safeFileName);
  formData.append('folder', targetFolder);
  formData.append('useUniqueFileName', 'true');

  const authToken = Buffer.from(`${imageApiKey}:`).toString('base64');
  const ikRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    headers: { Authorization: `Basic ${authToken}` },
    body: formData
  });

  const ikData = await ikRes.json().catch(() => ({}));
  if (!ikRes.ok || !ikData.url) {
    console.error('[ImageKit upload error]', ikRes.status, ikData.message || '');
    const err = new Error('Image upload provider error.');
    err.statusCode = ikRes.status >= 400 && ikRes.status < 500 ? ikRes.status : 502;
    throw err;
  }
  return { ...ikData, safeFileName };
}

async function deleteFileFromImageKit(fileId, imageApiKey, expectedFolderPrefix = '') {
  const cleanId = typeof fileId === 'string' ? fileId.trim() : '';
  if (!FILE_ID_PATTERN.test(cleanId)) {
    const err = new Error('Invalid fileId.');
    err.statusCode = 400;
    throw err;
  }

  const authToken = Buffer.from(`${imageApiKey}:`).toString('base64');

  // Verify the file resides in the caller's authorized ImageKit folder before deleting
  if (expectedFolderPrefix) {
    const detailsRes = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(cleanId)}/details`, {
      method: 'GET',
      headers: { Authorization: `Basic ${authToken}` }
    });
    if (detailsRes.status === 404) return;
    if (!detailsRes.ok) {
      const err = new Error('Unable to verify image ownership before deletion.');
      err.statusCode = 502;
      throw err;
    }
    const details = await detailsRes.json().catch(() => ({}));
    const filePath = String(details.filePath || '');
    const prefix = expectedFolderPrefix.endsWith('/') ? expectedFolderPrefix : `${expectedFolderPrefix}/`;
    if (!filePath.startsWith(prefix)) {
      const err = new Error('Forbidden: Cannot delete image outside authorized folder.');
      err.statusCode = 403;
      throw err;
    }
  }

  const ikRes = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(cleanId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Basic ${authToken}` }
  });

  if (!ikRes.ok && ikRes.status !== 404) {
    console.error('[ImageKit delete error]', ikRes.status);
    const err = new Error('Failed to delete file from ImageKit.');
    err.statusCode = ikRes.status >= 400 && ikRes.status < 500 ? ikRes.status : 502;
    throw err;
  }
}

module.exports = {
  ALLOWED_FOLDERS,
  MAX_UPLOAD_BYTES,
  getImageKitKey,
  validateImagePayload,
  uploadBufferToImageKit,
  deleteFileFromImageKit
};
