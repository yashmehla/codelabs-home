const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const authenticateAdmin = require('../middleware/auth');

const escapeRegex = (text) => {
  return typeof text === 'string' ? text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&') : '';
};

// Admin: List all certificates
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const { search = '', track = '' } = req.query;
    let query = {};

    if (search) {
      const safeSearch = escapeRegex(search.trim());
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

    const certificates = await Certificate.find(query).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: certificates.length, data: certificates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin: Issue / Create Certificate
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const {
      certificateId,
      studentName,
      rollNumber,
      eventOrDomain,
      roleOrRank,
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
    const finalCertId = certificateId && certificateId.trim()
      ? certificateId.trim().toUpperCase()
      : `CL-2026-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    // Check duplicate
    const existing = await Certificate.findOne({ certificateId: finalCertId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Certificate ID "${finalCertId}" already exists. Please provide a unique ID.`
      });
    }

    const newCertificate = await Certificate.create({
      certificateId: finalCertId,
      studentName: studentName.trim(),
      rollNumber: rollNumber ? rollNumber.trim() : '',
      eventOrDomain: eventOrDomain.trim(),
      roleOrRank: roleOrRank ? roleOrRank.trim() : 'Participant',
      track: track ? track.trim() : 'General / Club Event',
      issueDate: issueDate ? new Date(issueDate) : new Date(),
      issuer: issuer ? issuer.trim() : 'CodeLABS Executive Council • JMIT Radaur',
      metadata: metadata || {}
    });

    res.status(201).json({
      success: true,
      message: 'Certificate issued successfully.',
      data: newCertificate
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Explicit Public Verification Route: /api/certificates/verify/:certId
router.get('/verify/:certId', async (req, res) => {
  try {
    const rawId = decodeURIComponent(req.params.certId).trim().toUpperCase();
    const certificate = await Certificate.findOne({ certificateId: rawId, isActive: true }).lean();
    
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: `Certificate with reference ID "${rawId}" not found or has been revoked.`
      });
    }

    res.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=1200');
    res.json({
      success: true,
      data: certificate
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Fallback Public Verification Route: /api/certificates/:certId
router.get('/:certId', async (req, res) => {
  try {
    const rawId = decodeURIComponent(req.params.certId).trim().toUpperCase();
    const certificate = await Certificate.findOne({ certificateId: rawId, isActive: true }).lean();
    
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: `Certificate with reference ID "${rawId}" not found or has been revoked.`
      });
    }

    res.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=1200');
    res.json({
      success: true,
      data: certificate
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin: Update Certificate
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const updated = await Certificate.findByIdAndUpdate(
      req.params.id,
      req.body,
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
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin: Delete / Revoke Certificate
router.delete('/:id', authenticateAdmin, async (req, res) => {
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
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

