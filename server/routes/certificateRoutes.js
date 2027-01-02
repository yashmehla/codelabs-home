const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const { requirePermission } = require('../middleware/auth');
const { findCertificatesByQuery } = require('../utils/certificateLookup');
const {
  cleanString,
  clampInt,
  safeDecodeURIComponent,
  getClientIp,
  createRateLimiter
} = require('../utils/security');
const requireCertificatesAccess = requirePermission('certificates');

const checkPdfRateLimit = createRateLimiter({ windowMs: 5 * 60 * 1000, max: 30 });
const MAX_BULK_IDS = 500;

const escapeRegex = (text) => {
  return typeof text === 'string' ? text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&') : '';
};

// Admin: List certificates (capped pagination)
router.get('/', requireCertificatesAccess, async (req, res) => {
  try {
    const search = cleanString(req.query.search, 120);
    const track = cleanString(req.query.track, 120);
    const limit = clampInt(req.query.limit, { min: 1, max: 500, fallback: 500 });
    const page = clampInt(req.query.page, { min: 1, max: 1000, fallback: 1 });
    let query = {};

    if (search) {
      const safeSearch = escapeRegex(search);
      query.$or = [
        { certificateId: { $regex: safeSearch, $options: 'i' } },
        { studentName: { $regex: safeSearch, $options: 'i' } },
        { rollNumber: { $regex: safeSearch, $options: 'i' } },
        { eventOrDomain: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    if (track && track !== 'all') {
      query.track = track;
    }

    const certificates = await Certificate.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    res.json({ success: true, count: certificates.length, data: certificates });
  } catch (error) {
    console.error('[GET /api/certificates]', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve certificates.' });
  }
});

// Admin: Issue / Create Certificate
router.post('/', requireCertificatesAccess, async (req, res) => {
  try {
    const {
      certificateId,
      studentName,
      rollNumber,
      eventOrDomain,
      roleOrRank,
      certificateType,
      track,
      issueDate,
      issuer,
      metadata
    } = req.body;

    if (!studentName || !eventOrDomain) {
      return res.status(400).json({
        success: false,
        message: 'Student name and event/domain are required fields.'
      });
    }

    // Auto-generate certificateId if omitted
    const year = new Date().getFullYear();
    const finalCertId = certificateId && certificateId.trim()
      ? certificateId.trim().toUpperCase()
      : `CL-${year}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    // Check duplicate
    const existing = await Certificate.findOne({ certificateId: finalCertId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Certificate ID "${finalCertId}" already exists. Please provide a unique ID.`
      });
    }

    const normalizedType = String(certificateType || '').toLowerCase().includes('part')
      ? 'participation'
      : 'achievement';

    const newCertificate = await Certificate.create({
      certificateId: finalCertId,
      studentName: studentName.trim(),
      rollNumber: rollNumber ? rollNumber.trim() : '',
      eventOrDomain: eventOrDomain.trim(),
      roleOrRank: roleOrRank ? roleOrRank.trim() : (normalizedType === 'participation' ? 'Participant' : 'Certificate of Excellence'),
      certificateType: normalizedType,
      track: track ? track.trim() : 'General / Club Event',
      issueDate: issueDate ? new Date(issueDate) : new Date(),
      issuer: issuer ? issuer.trim() : 'CodeLABS Executive Council • JMIT Radaur',
      metadata: metadata || {}
    });

    let emailStatus = { skipped: true };
    if (req.body?.sendEmail !== false) {
      try {
        const { sendCertificateIssuedEmail } = require('../utils/certificateEmail');
        emailStatus = await sendCertificateIssuedEmail(newCertificate);
      } catch (emailErr) {
        console.error('[POST /api/certificates email]', emailErr);
        emailStatus = { sent: false, error: 'Failed to send certificate email.' };
      }
    }

    res.status(201).json({
      success: true,
      message: emailStatus.sent
        ? `Certificate issued & emailed to ${emailStatus.to}.`
        : 'Certificate issued successfully.',
      emailStatus,
      data: newCertificate
    });
  } catch (error) {
    console.error('[POST /api/certificates]', error);
    res.status(500).json({ success: false, message: 'Failed to issue certificate.' });
  }
});

// Admin: Bulk Issue Certificates from Excel / CSV
router.post('/bulk', requireCertificatesAccess, async (req, res) => {
  try {
    const { certificates, defaults = {} } = req.body || {};
    if (!Array.isArray(certificates) || certificates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one certificate row is required.'
      });
    }
    if (certificates.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 500 certificates can be issued in a single upload.'
      });
    }

    const year = (defaults.issueDate ? new Date(defaults.issueDate) : new Date()).getFullYear() || new Date().getFullYear();
    const defaultEvent = String(defaults.eventOrDomain || '').trim();
    const defaultRole = String(defaults.roleOrRank || 'Participant').trim();
    const defaultType = String(defaults.certificateType || 'participation').toLowerCase().includes('ach')
      ? 'achievement'
      : 'participation';
    const defaultTrack = String(defaults.track || 'General / Club Event').trim();
    const parsedDefaultDate = defaults.issueDate ? new Date(defaults.issueDate) : new Date();
    const defaultDate = Number.isNaN(parsedDefaultDate.getTime()) ? new Date() : parsedDefaultDate;
    const defaultIssuer = String(defaults.issuer || 'CodeLABS Executive Council • JMIT Radaur').trim();

    const usedIds = new Set();
    const makeUniqueId = () => {
      let candidate = '';
      do {
        const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
        candidate = `CL-${year}-CERT-${rand}`;
      } while (usedIds.has(candidate));
      usedIds.add(candidate);
      return candidate;
    };

    const prepared = [];
    const skipped = [];

    for (let i = 0; i < certificates.length; i += 1) {
      const row = certificates[i] || {};
      const studentName = String(row.studentName || '').trim();
      const eventOrDomain = String(row.eventOrDomain || defaultEvent).trim();
      if (!studentName || !eventOrDomain) {
        skipped.push({ row: i + 1, reason: !studentName ? 'Missing student name' : 'Missing event/domain' });
        continue;
      }

      let certId = row.certificateId ? String(row.certificateId).trim().toUpperCase() : '';
      if (certId) {
        if (usedIds.has(certId)) {
          skipped.push({ row: i + 1, certificateId: certId, reason: 'Duplicate ID in upload file' });
          continue;
        }
        usedIds.add(certId);
      } else {
        certId = makeUniqueId();
      }

      const rawType = row.certificateType ? String(row.certificateType).toLowerCase() : '';
      const rowType = rawType
        ? (rawType.includes('ach') ? 'achievement' : 'participation')
        : 'participation';
      const parsedDate = row.issueDate ? new Date(row.issueDate) : defaultDate;
      prepared.push({
        certificateId: certId,
        studentName,
        rollNumber: row.rollNumber ? String(row.rollNumber).trim() : '',
        eventOrDomain,
        roleOrRank: String(row.roleOrRank || (rowType === 'participation' ? 'Participant' : defaultRole)).trim(),
        certificateType: rowType,
        track: String(row.track || defaultTrack).trim(),
        issueDate: Number.isNaN(parsedDate.getTime()) ? defaultDate : parsedDate,
        issuer: String(row.issuer || defaultIssuer).trim(),
        isActive: true
      });
    }

    if (prepared.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid certificate rows found.',
        skipped
      });
    }

    // Filter out IDs that already exist in MongoDB
    const candidateIds = prepared.map((p) => p.certificateId);
    const existingDocs = await Certificate.find({ certificateId: { $in: candidateIds } })
      .select('certificateId')
      .lean();
    const existingSet = new Set(existingDocs.map((d) => String(d.certificateId).toUpperCase()));

    const toInsert = [];
    for (const item of prepared) {
      if (existingSet.has(item.certificateId)) {
        skipped.push({ certificateId: item.certificateId, studentName: item.studentName, reason: 'Certificate ID already exists' });
      } else {
        toInsert.push(item);
      }
    }

    if (toInsert.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'All rows were skipped (duplicate Certificate IDs already exist).',
        skipped
      });
    }

    const inserted = await Certificate.insertMany(toInsert, { ordered: false });

    let emailSummary = null;
    if (req.body?.sendEmail !== false) {
      try {
        const { sendBulkCertificateEmails } = require('../utils/certificateEmail');
        emailSummary = await sendBulkCertificateEmails(inserted);
      } catch (emailErr) {
        console.error('[POST /api/certificates/bulk email]', emailErr);
        emailSummary = { sentCount: 0, failedCount: inserted.length, error: 'Failed to send bulk emails.' };
      }
    }

    res.status(201).json({
      success: true,
      createdCount: inserted.length,
      skippedCount: skipped.length,
      skipped,
      emailSummary,
      message: `Issued ${inserted.length} certificate(s)${skipped.length ? ` (${skipped.length} skipped)` : ''}${emailSummary?.sentCount ? ` • Emailed ${emailSummary.sentCount}` : ''}.`,
      data: inserted
    });
  } catch (error) {
    console.error('[POST /api/certificates/bulk]', error);
    res.status(500).json({ success: false, message: 'Bulk certificate generation failed.' });
  }
});

// Admin: Bulk Update Certificates (type, issueDate, track, eventOrDomain, roleOrRank)
router.patch('/bulk-update', requireCertificatesAccess, async (req, res) => {
  try {
    const { ids, updates = {} } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one certificate ID is required.' });
    }
    if (ids.length > MAX_BULK_IDS) {
      return res.status(400).json({ success: false, message: `Maximum ${MAX_BULK_IDS} certificates per batch.` });
    }

    const $set = {};
    if (updates.certificateType) {
      $set.certificateType = String(updates.certificateType).toLowerCase().includes('ach')
        ? 'achievement'
        : 'participation';
    }
    if (updates.issueDate) {
      const parsed = new Date(updates.issueDate);
      if (Number.isNaN(parsed.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid issueDate provided.' });
      }
      $set.issueDate = parsed;
    }
    if (typeof updates.track === 'string' && updates.track.trim()) {
      $set.track = updates.track.trim().slice(0, 120);
    }
    if (typeof updates.eventOrDomain === 'string' && updates.eventOrDomain.trim()) {
      $set.eventOrDomain = updates.eventOrDomain.trim().slice(0, 160);
    }
    if (typeof updates.roleOrRank === 'string' && updates.roleOrRank.trim()) {
      $set.roleOrRank = updates.roleOrRank.trim().slice(0, 120);
    }

    if (Object.keys($set).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid update fields provided.' });
    }

    const safeIds = ids.filter((id) => typeof id === 'string' && id.trim());
    const result = await Certificate.updateMany(
      { _id: { $in: safeIds } },
      { $set },
      { runValidators: true }
    );

    const matchedCount = result.matchedCount ?? result.n ?? 0;
    const modifiedCount = result.modifiedCount ?? result.nModified ?? 0;

    res.json({
      success: true,
      matchedCount,
      modifiedCount,
      message: `Updated ${matchedCount} certificate(s).`
    });
  } catch (error) {
    console.error('[PATCH /api/certificates/bulk-update]', error);
    res.status(500).json({ success: false, message: 'Bulk update failed.' });
  }
});

// Admin: Bulk Send Confirmation Emails for existing certificates
router.post('/bulk-send-email', requireCertificatesAccess, async (req, res) => {
  try {
    const { ids } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one certificate ID is required.' });
    }
    if (ids.length > MAX_BULK_IDS) {
      return res.status(400).json({ success: false, message: `Maximum ${MAX_BULK_IDS} certificates per email batch.` });
    }

    const safeIds = ids.filter((id) => typeof id === 'string' && id.trim());
    const certs = await Certificate.find({ _id: { $in: safeIds }, isActive: true }).lean();
    if (certs.length === 0) {
      return res.status(404).json({ success: false, message: 'No active certificates found for selection.' });
    }

    const { sendBulkCertificateEmails } = require('../utils/certificateEmail');
    const summary = await sendBulkCertificateEmails(certs);

    return res.json({
      success: true,
      ...summary,
      message: `Sent ${summary.sentCount} email(s)${summary.skippedCount ? ` (${summary.skippedCount} skipped - missing roll no or API key)` : ''}${summary.failedCount ? ` (${summary.failedCount} failed)` : ''}.`
    });
  } catch (error) {
    console.error('[POST /api/certificates/bulk-send-email]', error);
    return res.status(500).json({ success: false, message: 'Bulk email failed.' });
  }
});

// Admin: Send Confirmation Email for a single existing certificate
router.post('/:id/send-email', requireCertificatesAccess, async (req, res) => {
  try {
    const cert = await Certificate.findById(req.params.id).lean();
    if (!cert || !cert.isActive) {
      return res.status(404).json({ success: false, message: 'Active certificate not found.' });
    }

    const { sendCertificateIssuedEmail } = require('../utils/certificateEmail');
    const emailStatus = await sendCertificateIssuedEmail(cert);

    if (emailStatus.skipped) {
      return res.status(400).json({
        success: false,
        emailStatus,
        message: emailStatus.reason || 'Email skipped.'
      });
    }

    return res.json({
      success: true,
      emailStatus,
      message: `Certificate email sent to ${emailStatus.to}.`
    });
  } catch (error) {
    console.error('[POST /api/certificates/:id/send-email]', error);
    return res.status(500).json({ success: false, message: 'Failed to send email.' });
  }
});

// Admin: Bulk Revoke / Delete Certificates
router.post('/bulk-delete', requireCertificatesAccess, async (req, res) => {
  try {
    const { ids } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one certificate ID is required.' });
    }
    if (ids.length > MAX_BULK_IDS) {
      return res.status(400).json({ success: false, message: `Maximum ${MAX_BULK_IDS} certificates per delete batch.` });
    }

    const safeIds = ids.filter((id) => typeof id === 'string' && id.trim());
    const result = await Certificate.deleteMany({ _id: { $in: safeIds } });
    res.json({
      success: true,
      deletedCount: result.deletedCount || 0,
      message: `Revoked ${result.deletedCount || 0} certificate(s).`
    });
  } catch (error) {
    console.error('[POST /api/certificates/bulk-delete]', error);
    res.status(500).json({ success: false, message: 'Bulk delete failed.' });
  }
});

const sendCertificatePdfResponse = async (req, res, rawQuery) => {
  if (!checkPdfRateLimit(getClientIp(req))) {
    return res.status(429).json({
      success: false,
      message: 'Too many PDF requests. Please wait a few minutes and try again.'
    });
  }

  const cleanInput = safeDecodeURIComponent(typeof rawQuery === 'string' ? rawQuery : '').trim().slice(0, 120);
  if (!cleanInput) {
    return res.status(400).json({
      success: false,
      message: 'certificateID query parameter is required (e.g. /api/certificates/file?certificateID=CL-2026-FSD-042).'
    });
  }

  const { certificate } = await findCertificatesByQuery(cleanInput);
  if (!certificate) {
    return res.status(404).json({
      success: false,
      message: `No active certificate found for "${cleanInput}".`
    });
  }

  const { generateCertificatePdfBuffer } = require('../utils/certificatePdf');
  const pdfBuffer = await generateCertificatePdfBuffer(certificate);
  const safeId = String(certificate.certificateId || 'CodeLABS').replace(/[^a-zA-Z0-9_-]/g, '_');
  const isInline =
    req.query.inline === '1' ||
    req.query.inline === 'true' ||
    cleanString(req.query.disposition, 20).toLowerCase() === 'inline';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Length', pdfBuffer.length);
  res.setHeader('Content-Disposition', `${isInline ? 'inline' : 'attachment'}; filename="${safeId}_CodeLABS_Certificate.pdf"`);
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  return res.send(pdfBuffer);
};

// Public Binary Certificate PDF Route: /api/certificates/file?certificateID=CL-2026-... or ?rollNumber=...
router.get('/file', async (req, res) => {
  try {
    const rawId =
      cleanString(req.query.certificateID, 120) ||
      cleanString(req.query.certificateId, 120) ||
      cleanString(req.query.certId, 120) ||
      cleanString(req.query.id, 120) ||
      cleanString(req.query.rollNumber, 120) ||
      cleanString(req.query.roll, 120);
    return await sendCertificatePdfResponse(req, res, rawId);
  } catch (error) {
    console.error('[GET /api/certificates/file]', error);
    return res.status(500).json({ success: false, message: 'Failed to generate certificate PDF.' });
  }
});

// Path Variant Binary Certificate PDF Route: /api/certificates/file/:certId
router.get('/file/:certId', async (req, res) => {
  try {
    return await sendCertificatePdfResponse(req, res, req.params.certId);
  } catch (error) {
    console.error('[GET /api/certificates/file/:certId]', error);
    return res.status(500).json({ success: false, message: 'Failed to generate certificate PDF.' });
  }
});

// Shared public verification handler
const handlePublicVerify = async (req, res) => {
  try {
    const cleanInput = safeDecodeURIComponent(req.params.certId || '').trim().slice(0, 120);
    const { certificate, matches } = await findCertificatesByQuery(req.params.certId);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: `No active certificate found for ID or Roll Number "${cleanInput}".`
      });
    }

    res.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    res.json({
      success: true,
      data: certificate,
      ...(matches.length > 1 ? { matches } : {})
    });
  } catch (error) {
    console.error('[GET /api/certificates verify]', error);
    res.status(500).json({ success: false, message: 'Failed to verify certificate.' });
  }
};

// Explicit Public Verification Route: /api/certificates/verify/:certId
router.get('/verify/:certId', handlePublicVerify);

// Fallback Public Verification Route: /api/certificates/:certId
router.get('/:certId', handlePublicVerify);

// Admin: Update Certificate (explicit field allowlist)
router.put('/:id', requireCertificatesAccess, async (req, res) => {
  try {
    const body = req.body || {};
    const fields = {};
    if (typeof body.certificateId === 'string' && body.certificateId.trim()) {
      fields.certificateId = body.certificateId.trim().toUpperCase().slice(0, 80);
    }
    if (typeof body.studentName === 'string' && body.studentName.trim()) {
      fields.studentName = body.studentName.trim().slice(0, 120);
    }
    if (typeof body.rollNumber === 'string') fields.rollNumber = body.rollNumber.trim().slice(0, 60);
    if (typeof body.eventOrDomain === 'string' && body.eventOrDomain.trim()) {
      fields.eventOrDomain = body.eventOrDomain.trim().slice(0, 160);
    }
    if (typeof body.roleOrRank === 'string') fields.roleOrRank = body.roleOrRank.trim().slice(0, 120);
    if (typeof body.certificateType === 'string') {
      fields.certificateType = body.certificateType.toLowerCase().includes('part') ? 'participation' : 'achievement';
    }
    if (typeof body.track === 'string') fields.track = body.track.trim().slice(0, 120);
    if (body.issueDate) {
      const parsed = new Date(body.issueDate);
      if (Number.isNaN(parsed.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid issueDate provided.' });
      }
      fields.issueDate = parsed;
    }
    if (typeof body.issuer === 'string') fields.issuer = body.issuer.trim().slice(0, 160);
    if (typeof body.isActive === 'boolean') fields.isActive = body.isActive;

    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid update fields provided.' });
    }

    const updated = await Certificate.findByIdAndUpdate(
      req.params.id,
      { $set: fields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }

    res.json({
      success: true,
      message: 'Certificate updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('[PUT /api/certificates/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to update certificate.' });
  }
});

// Admin: Delete / Revoke Certificate
router.delete('/:id', requireCertificatesAccess, async (req, res) => {
  try {
    const deleted = await Certificate.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }

    res.json({
      success: true,
      message: 'Certificate removed / revoked successfully.'
    });
  } catch (error) {
    console.error('[DELETE /api/certificates/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to revoke certificate.' });
  }
});

module.exports = router;

