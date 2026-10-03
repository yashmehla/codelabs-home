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

// HTML Helper for Social & Search Crawler Open Graph & SEO Metatags
function renderMetaHTML({ title, description, url, image = 'https://thecodelabs.org/assets/favicon-wa.png', cardType = 'summary', imageWidth = 120, imageHeight = 120, bodyContent = '' }) {
  const fullTitle = title.includes('CodeLABS') ? title : `${title} • CodeLABS`;
  const imageType = image.endsWith('.jpg') || image.endsWith('.jpeg') ? 'image/jpeg' : (image.endsWith('.svg') ? 'image/svg+xml' : 'image/png');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullTitle}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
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

  <!-- Schema.org JSON-LD for Google Knowledge Graph & Organization Entity -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://thecodelabs.org/#website",
        "url": "https://thecodelabs.org/",
        "name": "CodeLABS",
        "description": "Official Student Technical & Computing Club at JMIT Radaur",
        "publisher": {
          "@type": "EducationalOrganization",
          "@id": "https://thecodelabs.org/#organization",
          "name": "CodeLABS",
          "url": "https://thecodelabs.org/",
          "logo": "https://thecodelabs.org/assets/logo.png"
        }
      },
      {
        "@type": "EducationalOrganization",
        "@id": "https://thecodelabs.org/#organization",
        "name": "CodeLABS",
        "alternateName": ["CodeLABS JMIT", "CodeLABS Club", "CodeLABS Technical Club", "The CodeLABS Organization"],
        "url": "https://thecodelabs.org/",
        "logo": "https://thecodelabs.org/assets/logo.png",
        "image": "https://thecodelabs.org/assets/banner.png",
        "description": "Official student computing club of Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur.",
        "email": "codelabs@jmit.ac.in",
        "sameAs": [
          "https://github.com/thecodelabsorg",
          "https://www.linkedin.com/company/thecodelabsorg/",
          "https://jmit.ac.in/"
        ],
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Department of Computer Science & Engineering, JMIT, Chhota Bans",
          "addressLocality": "Radaur",
          "addressRegion": "Haryana",
          "postalCode": "135133",
          "addressCountry": "IN"
        }
      }
    ]
  }
  </script>
</head>
<body style="background:#141413;color:#faf9f5;font-family:sans-serif;padding:2rem;max-width:800px;margin:0 auto;line-height:1.6;">
  <h1>${fullTitle}</h1>
  <p style="font-size:1.15rem;color:#b0aea5;">${description}</p>
  ${bodyContent ? `<div style="margin-top:1.5rem;color:#e8e6df;">${bodyContent}</div>` : ''}
</body>

</html>`;
}

// Dynamic Sitemap Endpoint (Always delivers live timestamps & every published dispatch to Googlebot)
app.get('/sitemap.xml', async (req, res) => {
  try {
    const Article = require('../server/models/Article');
    let articles = [];
    try {
      articles = await Article.find({}).select('slug customId updatedAt createdAt date title').lean();
    } catch (dbErr) {
      console.warn('[Sitemap DB Fetch Warning]', dbErr.message);
    }

    const baseUrl = 'https://thecodelabs.org';
    const now = new Date().toISOString();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <!-- Core Static Pages -->
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${baseUrl}/assets/logo.png</image:loc>
      <image:title>CodeLABS Official Logo • JMIT Radaur</image:title>
    </image:image>
  </url>
  <url>
    <loc>${baseUrl}/domains</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/members</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/events</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/news</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/verify</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
`;

    if (Array.isArray(articles) && articles.length > 0) {
      for (const art of articles) {
        const articleSlug = art.slug || art.customId || art._id;
        const lastModDate = new Date(art.updatedAt || art.date || art.createdAt || Date.now()).toISOString();
        xml += `  <url>
    <loc>${baseUrl}/news/${articleSlug}</loc>
    <lastmod>${lastModDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>\n`;
      }
    }

    xml += `</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.send(xml);
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).send('Error generating sitemap');
  }
});

// 1. Members Route Open Graph & SEO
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

// 2. Domains Route Open Graph & SEO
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

// 3. Events Route Open Graph & SEO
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

// 4. News Index Route Open Graph & SEO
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

// 5. Dynamic Article View Open Graph & SEO (Queries MongoDB)
app.get('/news/:id', async (req, res) => {
  const { id } = req.params;
  let title = 'Official Announcement';
  let description = 'Official technical notice and dispatch from CodeLABS at JMIT Radaur.';
  let image = 'https://thecodelabs.org/assets/banner.png';
  let cardType = 'summary_large_image';
  let bodyContent = '';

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
      bodyContent = article.content ? `<p>${article.content.slice(0, 500)}...</p>` : '';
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
    imageHeight: 630,
    bodyContent
  }));
});

// 6. Verify Certificate Route Open Graph & SEO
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

