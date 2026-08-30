const express = require('express');
const router = express.Router();
const Member = require('../models/Member');

// GET /api/members - Get all team members grouped or sorted
router.get('/', async (req, res) => {
  try {
    const domain = req.query.domain;
    let query = {};
    if (domain && domain !== 'all') {
      query.domain = domain;
    }

    const members = await Member.find(query).sort({ order: 1, createdAt: 1 });
    res.json({ success: true, data: members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
