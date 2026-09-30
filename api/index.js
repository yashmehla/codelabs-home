const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../server/config/db');

dotenv.config();

const app = express();

// Middleware to ensure DB connection is ready before processing API requests (essential for Serverless)
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.warn('[Serverless DB Middleware Notice]', err.message);
  }
  next();
});

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount REST API Routes
app.use('/api/articles', require('../server/routes/articleRoutes'));
app.use('/api/members', require('../server/routes/memberRoutes'));
app.use('/api/events', require('../server/routes/eventRoutes'));
app.use('/api/certificates', require('../server/routes/certificateRoutes'));

// HTML Helper for Social Crawler Open Graph Metatags
function renderMetaHTML({ title, description, url, image = 'https://thecodelabs.org/assets/favicon-wa.png', cardType = 'summary', imageWidth = 120, imageHeight = 120 }) {
  const fullTitle = title.includes('CodeLABS') ? title : `${title} • CodeLABS`;
  const imageType = image.endsWith('.jpg') || image.endsWith('.jpeg') ? 'image/jpeg' : (image.endsWith('.svg') ? 'image/svg+xml' : 'image/png');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${fullTitle}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <link rel="icon" type="image/png" href="https://thecodelabs.org/assets/favicon.png">

  <!-- Open Graph / WhatsApp / Facebook -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="CodeLABS">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:secure_url" content="${image}">
  <meta property="og:image:type" content="${imageType}">
  <meta property="og:image:width" content="${imageWidth}">
  <meta property="og:image:height" content="${imageHeight}">
  <meta property="og:image:alt" content="CodeLABS">
  <link rel="image_src" href="${image}">

  <!-- Twitter / X -->
  <meta property="twitter:card" content="${cardType}">
  <meta property="twitter:url" content="${url}">
  <meta property="twitter:title" content="${fullTitle}">
  <meta property="twitter:description" content="${description}">
  <meta property="twitter:image" content="${image}">

  <!-- Human fallback redirect -->
  <meta http-equiv="refresh" content="0;url=${url}">
  <script>window.location.replace('${url}');</script>
</head>
<body style="background:#141413;color:#faf9f5;font-family:sans-serif;padding:2rem;">
  <h1>${fullTitle}</h1>
  <p>${description}</p>
</body>
</html>`;
}

// 1. Members Route Open Graph
app.get('/members', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    title: 'Members, Leadership & Domain Heads',
    description: 'Meet the executive council, domain heads, and faculty mentors guiding CodeLABS computing club at JMIT Radaur.',
    url: 'https://thecodelabs.org/members',
    image: 'https://thecodelabs.org/assets/favicon-wa.png',
    cardType: 'summary',
    imageWidth: 120,
    imageHeight: 120
  }));
});

// 2. Domains Route Open Graph
app.get('/domains', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    title: 'Curriculum & Specialized Domains',
    description: 'Explore CodeLABS engineering tracks: Artificial Intelligence & ML, Fullstack Web Development, and Data Structures & Algorithms at JMIT Radaur.',
    url: 'https://thecodelabs.org/domains',
    image: 'https://thecodelabs.org/assets/favicon-wa.png',
    cardType: 'summary',
    imageWidth: 120,
    imageHeight: 120
  }));
});

// 3. Events Route Open Graph
app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    title: 'Events, Hackathons & Technical Sprints',
    description: 'Explore upcoming workshops, competitive programming contests, hackathons, and guest engineering sessions at CodeLABS JMIT Radaur.',
    url: 'https://thecodelabs.org/events',
    image: 'https://thecodelabs.org/assets/favicon-wa.png',
    cardType: 'summary',
    imageWidth: 120,
    imageHeight: 120
  }));
});

// 4. News Index Route Open Graph
app.get('/news', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    title: 'Official Newsroom & Announcements',
    description: 'Latest official notices, engineering updates, cohort roadmaps, and intake announcements from CodeLABS JMIT Radaur.',
    url: 'https://thecodelabs.org/news',
    image: 'https://thecodelabs.org/assets/favicon-wa.png',
    cardType: 'summary',
    imageWidth: 120,
    imageHeight: 120
  }));
});

// 5. Dynamic Article View Open Graph (Queries MongoDB)
app.get('/news/:id', async (req, res) => {
  const { id } = req.params;
  let title = 'Official Announcement';
  let description = 'Official technical notice and dispatch from CodeLABS at JMIT Radaur.';
  let image = 'https://thecodelabs.org/assets/banner.png';
  let cardType = 'summary_large_image';

  try {
    const Article = require('../server/models/Article');
    let article = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      article = await Article.findById(id);
    }
    if (!article) {
      article = await Article.findOne({ $or: [{ slug: id }, { customId: id }] });
    }

    if (article) {
      title = article.title;
      description = article.summary || (article.content ? article.content.slice(0, 160) : description);
      if (article.image) {
        image = article.image.startsWith('http') ? article.image : `https://thecodelabs.org${article.image.startsWith('/') ? '' : '/'}${article.image}`;
      }
    }
  } catch (err) {
    console.warn('[Social Preview Article Fetch Notice]', err.message);
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    title,
    description,
    url: `https://thecodelabs.org/news/${id}`,
    image,
    cardType,
    imageWidth: 1200,
    imageHeight: 630
  }));
});

// 6. Verify Certificate Route Open Graph
app.get(['/verify', '/verify/:certId'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    title: 'Certificate & Credential Verification',
    description: 'Official credential verification portal for CodeLABS JMIT Radaur. Verify cohort completion, workshop credentials, and award certificates.',
    url: 'https://thecodelabs.org/verify',
    image: 'https://thecodelabs.org/assets/favicon-wa.png',
    cardType: 'summary',
    imageWidth: 120,
    imageHeight: 120
  }));
});

app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    await connectDB();
    if (mongoose.connection.readyState === 1) {
      dbStatus = 'connected';
    } else if (mongoose.connection.readyState === 2) {
      dbStatus = 'connecting';
    }
  } catch (e) {
    dbStatus = `error: ${e.message}`;
  }

  res.json({
    status: 'online',
    database: dbStatus,
    platform: 'Vercel Serverless',
    service: 'CodeLABS JMIT API',
    githubOrg: process.env.GITHUB_ORG_URL || 'https://github.com/thecodelabsorg'
  });
});

module.exports = app;
