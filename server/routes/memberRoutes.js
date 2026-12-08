const express = require('express');
const router = express.Router();
const Member = require('../models/Member');
const authenticateAdmin = require('../middleware/auth');

const INITIAL_MEMBERS = [
  {
    name: "Er. Kamal Gupta",
    role: "Club Faculty Mentor",
    department: "Department of Computer Science & Engineering",
    tier: "mentor",
    tiers: ["mentor"],
    domain: "Faculty Mentorship",
    bio: "Guiding the institutional vision, faculty mentorship, and academic excellence for CodeLABS at JMIT Radaur.",
    linkedin: "https://www.linkedin.com/in/kamalgupta123/",
    avatar: "/assets/kamal-gupta.png",
    order: 1
  },
  {
    name: "Sourav Dhiman",
    role: "President, Co-Founder & Head of Domain: Full Stack",
    department: "B.Tech CSE • 3rd Year",
    tier: "exec",
    tiers: ["exec", "head"],
    domain: "Full Stack Development",
    bio: "Architecting fullstack enterprise systems and distributed engineering curricula. Leading the Fullstack Development track.",
    github: "https://github.com/xevesklabs",
    avatar: "/assets/sourav-dhiman.png",
    order: 2
  },
  {
    name: "Yash Mehla",
    role: "Vice-President, Co-Founder & Head of Domain: AI/ML",
    department: "B.Tech CSE • 2nd Year",
    tier: "exec",
    tiers: ["exec", "head"],
    domain: "AI & Machine Learning",
    bio: "Leading machine learning research, neural architectures, and edge computer vision pipelines for student cohorts.",
    github: "https://github.com/yashmehla",
    linkedin: "https://www.linkedin.com/in/mehla/",
    avatar: "/assets/yash-mehla.png",
    order: 3
  },
  {
    name: "Arush Panjeta",
    role: "Secretary",
    department: "B.Tech CSE • 2nd Year",
    tier: "exec",
    tiers: ["exec"],
    domain: "Executive Operations",
    bio: "Coordinating club administration, cohort operations, speaker sessions, and inter-domain communications.",
    linkedin: "https://www.linkedin.com/in/arush-panjeta-6494bb379/",
    avatar: "/assets/arush-panjeta.png",
    order: 4
  },
  {
    name: "Vriddhi Sharma",
    role: "Spokesperson",
    department: "B.Tech CSE • 3rd Year",
    tier: "exec",
    tiers: ["exec"],
    domain: "Public Relations",
    bio: "Official spokesperson for CodeLABS. Leading public communications, media relations, and student outreach at JMIT Radaur.",
    linkedin: "https://www.linkedin.com/in/vriddhi-sharma-2917a12b9/",
    avatar: "/assets/vriddhi-sharma.png",
    order: 5
  },
  {
    name: "Udayveer Hora",
    role: "Head of Domain: Technical DSA & CP",
    department: "B.Tech CSE • 2nd Year",
    tier: "head",
    tiers: ["head"],
    domain: "Data Structures & Algorithms",
    bio: "Directing competitive programming sprints, algorithmic workshops, and weekly timed contests on LeetCode and Codeforces.",
    github: "https://github.com/udayveerhora",
    linkedin: "https://www.linkedin.com/in/udayveer-hora-06a210358/",
    avatar: "/assets/udayveer-hora.png",
    order: 6
  }
];

let membersSeeded = false;

// Helper to seed members idempotently only when collection is empty
async function ensureMembersSeeded() {
  if (membersSeeded) return;
  try {
    const count = await Member.countDocuments();
    if (count === 0) {
      for (const mem of INITIAL_MEMBERS) {
        await Member.findOneAndUpdate(
          { name: mem.name },
          { $setOnInsert: mem },
          { upsert: true, new: true }
        );
      }
    }
    membersSeeded = true;
  } catch (err) {
    console.warn('Member seeding notice:', err.message);
  }
}

// GET /api/members - List all members with Lean Query & CDN Caching
router.get('/', async (req, res) => {
  try {
    await ensureMembersSeeded();
    const members = await Member.find({ isActive: { $ne: false } })
      .select('name role department tier tiers domain bio avatar github linkedin profileLink email order isActive')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=20');
    }
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/members/upload-photo - Upload member photo to ImageKit using IMAGEAPI secret (Admin Protected)
router.post('/upload-photo', authenticateAdmin, async (req, res) => {
  try {
    const rawKey = process.env.IMAGEAPI || '';
    const imageApiKey = String(rawKey).trim().replace(/^["']|["']$/g, '');
    if (!imageApiKey) {
      return res.status(500).json({
        success: false,
        message: 'IMAGEAPI environment secret is not configured on the server.'
      });
    }

    const { fileData, fileName, folder } = req.body || {};
    if (!fileData || typeof fileData !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'fileData (base64 or data URI) is required.'
      });
    }

    const safeFileName = String(fileName || `member-${Date.now()}.jpg`)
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
      headers: {
        Authorization: `Basic ${authToken}`
      },
      body: formData
    });

    const ikData = await ikRes.json().catch(() => ({}));
    if (!ikRes.ok || !ikData.url) {
      return res.status(ikRes.status >= 400 ? ikRes.status : 502).json({
        success: false,
        message: ikData.message || 'ImageKit upload failed.'
      });
    }

    res.json({
      success: true,
      url: ikData.url,
      fileId: ikData.fileId || '',
      name: ikData.name || safeFileName
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload photo to ImageKit.'
    });
  }
});

// DELETE /api/members/upload-photo/:fileId - Delete uploaded photo from ImageKit (Admin Protected)
router.delete('/upload-photo/:fileId', authenticateAdmin, async (req, res) => {
  try {
    const rawKey = process.env.IMAGEAPI || '';
    const imageApiKey = String(rawKey).trim().replace(/^["']|["']$/g, '');
    if (!imageApiKey) {
      return res.status(500).json({
        success: false,
        message: 'IMAGEAPI environment secret is not configured on the server.'
      });
    }

    const fileId = String(req.params.fileId || '').trim();
    if (!fileId) {
      return res.status(400).json({ success: false, message: 'fileId is required.' });
    }

    const authToken = Buffer.from(`${imageApiKey}:`).toString('base64');
    const ikRes = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Basic ${authToken}`
      }
    });

    if (!ikRes.ok && ikRes.status !== 404) {
      const ikData = await ikRes.json().catch(() => ({}));
      return res.status(ikRes.status).json({
        success: false,
        message: ikData.message || 'Failed to delete file from ImageKit.'
      });
    }

    res.json({ success: true, message: 'Uploaded photo deleted from ImageKit.' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete photo from ImageKit.'
    });
  }
});

// POST /api/members - Create new member (Admin Protected)
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const { name, role, department, tier, tiers, domain, bio, avatar, github, linkedin, profileLink, email, order } = req.body;

    if (!name || !role) {
      return res.status(400).json({ success: false, message: 'Name and role are required.' });
    }

    const member = await Member.create({
      name: name.trim(),
      role: role.trim(),
      department: department || 'B.Tech CSE • JMIT Radaur',
      tier: tier || 'exec',
      tiers: Array.isArray(tiers) ? tiers : (tier ? [tier] : ['exec']),
      domain: domain || 'General',
      bio: bio || '',
      avatar: avatar || '/assets/avatar-placeholder.png',
      github: github || '',
      linkedin: linkedin || '',
      profileLink: profileLink || '',
      email: email || '',
      order: Number(order) || 10,
      isActive: true
    });

    res.status(201).json({ success: true, message: 'Member profile added.', data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/members/:id - Update member (Admin Protected)
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const updated = await Member.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    res.json({ success: true, message: 'Member profile updated.', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/members/:id - Delete member (Admin Protected)
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const deleted = await Member.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }
    res.json({ success: true, message: 'Member removed from roster.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
