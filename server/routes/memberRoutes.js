const express = require('express');
const router = express.Router();
const Member = require('../models/Member');
const { requirePermission } = require('../middleware/auth');
const {
  MAX_UPLOAD_BYTES,
  getImageKitKey,
  uploadBufferToImageKit,
  deleteFileFromImageKit
} = require('../utils/imagekit');
const {
  cleanString,
  sanitizeUrl,
  getSafeErrorMessage,
  getTrustedSiteOrigin,
  assertSafePublicHttpsUrl
} = require('../utils/security');
const requireMembersAccess = requirePermission('members');

const PUBLIC_MEMBER_FIELDS = 'name role department tier tiers domain bio avatar github linkedin profileLink order isActive';
const ADMIN_MEMBER_FIELDS = `${PUBLIC_MEMBER_FIELDS} email`;

// GET /api/members - Public roster (omits member email addresses)
router.get('/', async (req, res) => {
  try {
    const members = await Member.find({ isActive: { $ne: false } })
      .select(PUBLIC_MEMBER_FIELDS)
      .sort({ order: 1, createdAt: 1 })
      .lean();

    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=20');
    }
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    console.error('[GET /api/members]', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve members.' });
  }
});

// GET /api/members/admin - Authenticated roster including member email for editing in /admin
router.get('/admin', requireMembersAccess, async (req, res) => {
  try {
    const members = await Member.find({ isActive: { $ne: false } })
      .select(ADMIN_MEMBER_FIELDS)
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    console.error('[GET /api/members/admin]', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve admin member roster.' });
  }
});

// POST /api/members/upload-photo - Upload member photo to ImageKit using IMAGEAPI secret (Admin Protected)
router.post('/upload-photo', requireMembersAccess, async (req, res) => {
  try {
    const imageApiKey = getImageKitKey();
    if (!imageApiKey) {
      return res.status(500).json({
        success: false,
        message: 'IMAGEAPI environment secret is not configured on the server.'
      });
    }

    const { fileData, fileName } = req.body || {};
    if (!fileData || typeof fileData !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'fileData (base64 or data URI) is required.'
      });
    }

    const ikData = await uploadBufferToImageKit(
      fileData,
      fileName || `member-${Date.now()}.jpg`,
      imageApiKey,
      '/CodeLABS/Members'
    );

    res.json({
      success: true,
      url: ikData.url,
      fileId: ikData.fileId || '',
      name: ikData.name || ikData.safeFileName
    });
  } catch (error) {
    console.error('[POST /api/members/upload-photo]', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: getSafeErrorMessage(error, 'Failed to upload photo to ImageKit.')
    });
  }
});

// DELETE /api/members/upload-photo/:fileId - Delete uploaded photo from ImageKit (Admin Protected)
router.delete('/upload-photo/:fileId', requireMembersAccess, async (req, res) => {
  try {
    const imageApiKey = getImageKitKey();
    if (!imageApiKey) {
      return res.status(500).json({
        success: false,
        message: 'IMAGEAPI environment secret is not configured on the server.'
      });
    }

    const fileId = cleanString(req.params.fileId, 120);
    if (!fileId) {
      return res.status(400).json({ success: false, message: 'fileId is required.' });
    }

    await deleteFileFromImageKit(fileId, imageApiKey, '/CodeLABS/Members');
    res.json({ success: true, message: 'Uploaded photo deleted from ImageKit.' });
  } catch (error) {
    console.error('[DELETE /api/members/upload-photo]', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: getSafeErrorMessage(error, 'Failed to delete photo from ImageKit.')
    });
  }
});

const isImageKitAvatar = (url) => Boolean(url && /ik\.imagekit\.io/i.test(String(url)));
const isDefaultPlaceholder = (url) =>
  !url || !String(url).trim() || /avatar-placeholder\.png/i.test(String(url));

const ALLOWED_TIERS = new Set(['mentor', 'exec', 'lead', 'head', 'member']);

function pickMemberFields(body, isCreate = false) {
  const out = {};
  if (typeof body.name === 'string') out.name = body.name.trim().slice(0, 120);
  if (typeof body.role === 'string') out.role = body.role.trim().slice(0, 160);
  if (typeof body.department === 'string') out.department = body.department.trim().slice(0, 160);
  if (typeof body.tier === 'string' && ALLOWED_TIERS.has(body.tier)) out.tier = body.tier;
  if (Array.isArray(body.tiers)) {
    out.tiers = [...new Set(body.tiers.filter((t) => typeof t === 'string' && ALLOWED_TIERS.has(t)))];
  }
  if (typeof body.domain === 'string') out.domain = body.domain.trim().slice(0, 120);
  if (typeof body.bio === 'string') out.bio = body.bio.trim().slice(0, 1000);
  if (typeof body.avatar === 'string') {
    const safeAvatar = sanitizeUrl(body.avatar, { allowMailto: false, allowRelative: true });
    out.avatar = safeAvatar || '/assets/avatar-placeholder.png';
  }
  if (typeof body.github === 'string') out.github = sanitizeUrl(body.github, { allowRelative: false });
  if (typeof body.linkedin === 'string') out.linkedin = sanitizeUrl(body.linkedin, { allowRelative: false });
  if (typeof body.profileLink === 'string') out.profileLink = sanitizeUrl(body.profileLink, { allowRelative: false });
  if (typeof body.email === 'string') out.email = body.email.trim().slice(0, 180);
  if (body.order !== undefined && Number.isFinite(Number(body.order))) out.order = Number(body.order);
  if (typeof body.isActive === 'boolean' && !isCreate) out.isActive = body.isActive;
  return out;
}

async function migrateMemberAvatarToImageKit(member, imageApiKey) {
  if (!member || isDefaultPlaceholder(member.avatar) || isImageKitAvatar(member.avatar)) {
    return { skipped: true };
  }

  let sourceUrl = String(member.avatar).trim();
  if (sourceUrl.startsWith('/') && !sourceUrl.startsWith('//')) {
    sourceUrl = `${getTrustedSiteOrigin()}${sourceUrl}`;
  }

  let fileData = sourceUrl;
  let ext = 'jpg';

  if (!sourceUrl.startsWith('data:')) {
    const safeUrl = await assertSafePublicHttpsUrl(sourceUrl);
    const imgRes = await fetch(safeUrl, { redirect: 'error' });
    if (!imgRes.ok) {
      throw new Error(`Failed to fetch existing avatar (${imgRes.status})`);
    }
    const contentLength = Number(imgRes.headers.get('content-length') || '0');
    if (contentLength > MAX_UPLOAD_BYTES) {
      throw new Error('Existing avatar exceeds maximum allowed size (6 MB).');
    }
    const contentType = (imgRes.headers.get('content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(contentType)) {
      throw new Error(`Existing avatar URL is not a supported image (${contentType})`);
    }
    if (contentType.includes('png')) ext = 'png';
    else if (contentType.includes('webp')) ext = 'webp';
    else if (contentType.includes('gif')) ext = 'gif';

    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (buf.length > MAX_UPLOAD_BYTES) {
      throw new Error('Existing avatar exceeds maximum allowed size (6 MB).');
    }
    fileData = `data:${contentType};base64,${buf.toString('base64')}`;
  }

  const slug = String(member.name || 'member')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'member';
  const ikData = await uploadBufferToImageKit(
    fileData,
    `${slug}_${member._id}.${ext}`,
    imageApiKey,
    '/CodeLABS/Members'
  );

  member.avatar = ikData.url;
  await member.save();
  return { migrated: true, member, url: ikData.url };
}

// POST /api/members/merge-avatars - Migrate all non-ImageKit member avatars to ImageKit (Admin Protected)
router.post('/merge-avatars', requireMembersAccess, async (req, res) => {
  try {
    const imageApiKey = getImageKitKey();
    if (!imageApiKey) {
      return res.status(500).json({
        success: false,
        message: 'IMAGEAPI environment secret is not configured on the server.'
      });
    }

    const candidates = await Member.find({
      avatar: { $exists: true, $nin: ['', null, '/assets/avatar-placeholder.png'] }
    });

    const targets = candidates.filter(
      (m) => !isDefaultPlaceholder(m.avatar) && !isImageKitAvatar(m.avatar)
    );

    let migratedCount = 0;
    const errors = [];
    for (const member of targets) {
      try {
        const result = await migrateMemberAvatarToImageKit(member, imageApiKey);
        if (result.migrated) migratedCount++;
      } catch (err) {
        errors.push({ id: member._id, name: member.name, error: err.message });
      }
    }

    res.json({
      success: true,
      totalChecked: targets.length,
      migratedCount,
      failedCount: errors.length,
      errors,
      message: `Merged ${migratedCount} of ${targets.length} member avatar(s) to ImageAPI.`
    });
  } catch (error) {
    console.error('[POST /api/members/merge-avatars]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to merge member avatars.'
    });
  }
});

// POST /api/members/:id/merge-avatar - Migrate a single member's avatar to ImageKit (Admin Protected)
router.post('/:id/merge-avatar', requireMembersAccess, async (req, res) => {
  try {
    const imageApiKey = getImageKitKey();
    if (!imageApiKey) {
      return res.status(500).json({
        success: false,
        message: 'IMAGEAPI environment secret is not configured on the server.'
      });
    }

    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    if (isImageKitAvatar(member.avatar) || isDefaultPlaceholder(member.avatar)) {
      return res.json({
        success: true,
        skipped: true,
        data: member,
        message: 'Member already uses ImageAPI or has no custom avatar.'
      });
    }

    const result = await migrateMemberAvatarToImageKit(member, imageApiKey);
    res.json({
      success: true,
      data: result.member,
      url: result.url,
      message: `Merged ${member.name}'s photo to ImageAPI.`
    });
  } catch (error) {
    console.error('[POST /api/members/:id/merge-avatar]', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to merge member avatar.'
    });
  }
});

// POST /api/members - Create new member (Admin Protected)
router.post('/', requireMembersAccess, async (req, res) => {
  try {
    const fields = pickMemberFields(req.body || {}, true);
    if (!fields.name || !fields.role) {
      return res.status(400).json({ success: false, message: 'Name and role are required.' });
    }

    const member = await Member.create({
      name: fields.name,
      role: fields.role,
      department: fields.department || 'B.Tech CSE • JMIT Radaur',
      tier: fields.tier || 'exec',
      tiers: fields.tiers && fields.tiers.length > 0 ? fields.tiers : [fields.tier || 'exec'],
      domain: fields.domain || 'General',
      bio: fields.bio || '',
      avatar: fields.avatar || '/assets/avatar-placeholder.png',
      github: fields.github || '',
      linkedin: fields.linkedin || '',
      profileLink: fields.profileLink || '',
      email: fields.email || '',
      order: fields.order ?? 10,
      isActive: true
    });

    res.status(201).json({ success: true, message: 'Member profile added.', data: member });
  } catch (error) {
    console.error('[POST /api/members]', error);
    res.status(500).json({ success: false, message: 'Failed to create member profile.' });
  }
});

// PUT /api/members/:id - Update member (Admin Protected)
router.put('/:id', requireMembersAccess, async (req, res) => {
  try {
    const fields = pickMemberFields(req.body || {}, false);
    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid update fields provided.' });
    }

    const updated = await Member.findByIdAndUpdate(
      req.params.id,
      { $set: fields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    res.json({ success: true, message: 'Member profile updated.', data: updated });
  } catch (error) {
    console.error('[PUT /api/members/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to update member profile.' });
  }
});

// DELETE /api/members/:id - Delete member (Admin Protected)
router.delete('/:id', requireMembersAccess, async (req, res) => {
  try {
    const deleted = await Member.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }
    res.json({ success: true, message: 'Member removed from roster.' });
  } catch (error) {
    console.error('[DELETE /api/members/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to remove member.' });
  }
});

module.exports = router;
