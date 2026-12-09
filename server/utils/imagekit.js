const getImageKitKey = () => {
  const rawKey = process.env.IMAGEAPI || '';
  return String(rawKey).trim().replace(/^["']|["']$/g, '');
};

async function uploadBufferToImageKit(fileData, fileName, imageApiKey, folder = '/CodeLABS/Members') {
  const safeFileName = String(fileName || `upload-${Date.now()}.jpg`)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
  const targetFolder = folder && String(folder).startsWith('/')
    ? String(folder).slice(0, 80)
    : '/CodeLABS/Members';

  const formData = new FormData();
  formData.append('file', fileData);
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
    const err = new Error(ikData.message || 'ImageKit upload failed.');
    err.statusCode = ikRes.status >= 400 ? ikRes.status : 502;
    throw err;
  }
  return { ...ikData, safeFileName };
}

async function deleteFileFromImageKit(fileId, imageApiKey) {
  const authToken = Buffer.from(`${imageApiKey}:`).toString('base64');
  const ikRes = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Basic ${authToken}` }
  });

  if (!ikRes.ok && ikRes.status !== 404) {
    const ikData = await ikRes.json().catch(() => ({}));
    const err = new Error(ikData.message || 'Failed to delete file from ImageKit.');
    err.statusCode = ikRes.status;
    throw err;
  }
}

module.exports = {
  getImageKitKey,
  uploadBufferToImageKit,
  deleteFileFromImageKit
};
