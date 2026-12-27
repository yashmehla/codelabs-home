const express = require('express');
const router = express.Router();
const SiteConfig = require('../models/SiteConfig');
const { authenticateAdmin } = require('../middleware/auth');
const { getImageKitKey, uploadBufferToImageKit } = require('../utils/imagekit');

const DEFAULT_TICKER_ITEMS = [
  {
    badge: 'INTAKE',
    text: 'Winter 2K27 Intakes commencing January 2027 • JMIT Radaur',
    link: '',
    active: true
  },
  {
    badge: '',
    text: 'Track 01: Artificial Intelligence & Machine Learning',
    link: '/domains#domain-ai',
    active: true
  },
  {
    badge: '',
    text: 'Track 02: Fullstack Systems (MERN & Java 21)',
    link: '/domains#domain-dev',
    active: true
  },
  {
    badge: '',
    text: 'Track 03: Technical Data Structures & Algorithms',
    link: '/domains#domain-dsa',
    active: true
  }
];

const DEFAULT_SHOWCASE_PROJECTS = [
  {
    name: 'CodeLABS Portal',
    subtext: 'apply.thecodelabs.org',
    logoUrl: '/assets/logo.png',
    redirectUrl: 'https://apply.thecodelabs.org',
    active: true
  },
  {
    name: 'UniPYQ',
    subtext: 'unipyq.thecodelabs.org',
    logoUrl: '/assets/logo.png',
    redirectUrl: 'https://unipyq.thecodelabs.org',
    active: true
  },
  {
    name: 'Speedtest',
    subtext: 'speed.thecodelabs.org',
    logoUrl: '/assets/logo.png',
    redirectUrl: 'https://speed.thecodelabs.org',
    active: true
  },
  {
    name: 'Verify',
    subtext: 'thecodelabs.org/verify',
    logoUrl: '/assets/logo.png',
    redirectUrl: '/verify',
    active: true
  }
];

function getDefaultSiteConfig() {
  return {
    tickerEnabled: true,
    tickerItems: DEFAULT_TICKER_ITEMS,
    showcaseEnabled: true,
    showcaseLabel: 'ECOSYSTEM & PROJECTS',
    showcaseProjects: DEFAULT_SHOWCASE_PROJECTS
  };
}

function sanitizeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (raw.startsWith('/') || raw.startsWith('https://') || raw.startsWith('http://')) {
    return raw.slice(0, 1000);
  }
  return '';
}

// GET /api/site-config - Public read for top ticker & home project showcase ribbon
router.get('/', async (req, res) => {
  try {
    const doc = await SiteConfig.findById('default').lean();
    const defaults = getDefaultSiteConfig();
    const data = doc
      ? {
          tickerEnabled: typeof doc.tickerEnabled === 'boolean' ? doc.tickerEnabled : defaults.tickerEnabled,
          tickerItems: Array.isArray(doc.tickerItems) ? doc.tickerItems : defaults.tickerItems,
          showcaseEnabled: typeof doc.showcaseEnabled === 'boolean' ? doc.showcaseEnabled : defaults.showcaseEnabled,
          showcaseLabel: typeof doc.showcaseLabel === 'string' ? doc.showcaseLabel : defaults.showcaseLabel,
          showcaseProjects: Array.isArray(doc.showcaseProjects) ? doc.showcaseProjects : defaults.showcaseProjects
        }
      : defaults;

    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
    }

    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/site-config - Admin update for top ticker & home project showcase ribbon
router.put('/', authenticateAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const rawTickerItems = Array.isArray(body.tickerItems) ? body.tickerItems : [];
    const rawShowcaseProjects = Array.isArray(body.showcaseProjects) ? body.showcaseProjects : [];

    const tickerItems = rawTickerItems
      .map((item) => ({
        badge: String(item?.badge || '').trim().slice(0, 24),
        text: String(item?.text || '').trim().slice(0, 240),
        link: sanitizeUrl(item?.link),
        active: item?.active !== false
      }))
      .filter((item) => item.text.length > 0)
      .slice(0, 30);

    const showcaseProjects = rawShowcaseProjects
      .map((proj) => ({
        name: String(proj?.name || '').trim().slice(0, 80),
        subtext: String(proj?.subtext || '').trim().slice(0, 60),
        logoUrl: sanitizeUrl(proj?.logoUrl),
        redirectUrl: sanitizeUrl(proj?.redirectUrl),
        active: proj?.active !== false
      }))
      .filter((proj) => proj.logoUrl.length > 0)
      .slice(0, 40);

    const update = {
      tickerEnabled: body.tickerEnabled !== false,
      tickerItems,
      showcaseEnabled: body.showcaseEnabled !== false,
      showcaseLabel: String(body.showcaseLabel ?? 'ECOSYSTEM & PROJECTS').trim().slice(0, 80),
      showcaseProjects
    };

    const doc = await SiteConfig.findByIdAndUpdate(
      'default',
      { $set: update },
      { upsert: true, new: true, lean: true }
    );

    return res.json({
      success: true,
      message: 'Site ticker and project showcase settings saved.',
      data: {
        tickerEnabled: doc.tickerEnabled,
        tickerItems: doc.tickerItems,
        showcaseEnabled: doc.showcaseEnabled,
        showcaseLabel: doc.showcaseLabel,
        showcaseProjects: doc.showcaseProjects
      }
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || 'Failed to save site settings.' });
  }
});

// POST /api/site-config/upload-logo - Upload showcase project logo to ImageKit
router.post('/upload-logo', authenticateAdmin, async (req, res) => {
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
    const uploaded = await uploadBufferToImageKit(
      fileData,
      fileName || `showcase-logo-${Date.now()}.png`,
      imageApiKey,
      '/CodeLABS/Showcase'
    );
    return res.json({
      success: true,
      url: uploaded.url,
      fileId: uploaded.fileId || '',
      name: uploaded.name || uploaded.safeFileName
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'ImageKit logo upload failed.'
    });
  }
});

module.exports = router;
