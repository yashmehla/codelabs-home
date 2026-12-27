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
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const {
  agentRouter,
  handleAgentVerify,
  handleAgentEvents,
  handleAgentMembers,
  hasAgentKeyParam
} = require('../server/routes/agentRoutes');

// Agent/Automation Plain-Text Key-Protected Endpoints
app.use('/api/agent', agentRouter);
app.get('/api/verify', handleAgentVerify);
app.get('/api/verify/:certId', handleAgentVerify);
app.get('/api/events', (req, res, next) => {
  if (hasAgentKeyParam(req)) return handleAgentEvents(req, res);
  return next();
});
app.get('/api/members', (req, res, next) => {
  if (hasAgentKeyParam(req)) return handleAgentMembers(req, res);
  return next();
});

// Mount REST API Routes
app.use('/api/admin', require('../server/routes/authRoutes'));
app.use('/api/articles', require('../server/routes/articleRoutes'));
app.use('/api/members', require('../server/routes/memberRoutes'));
app.use('/api/events', require('../server/routes/eventRoutes'));
app.use('/api/certificates', require('../server/routes/certificateRoutes'));
app.use('/api/site-config', require('../server/routes/siteConfigRoutes'));

// HTML Helper for Social & Search Crawler Open Graph & SEO Metatags
function renderMetaHTML({
  title,
  description,
  url,
  image = 'https://thecodelabs.org/assets/favicon-wa.png',
  cardType = 'summary',
  imageWidth = 120,
  imageHeight = 120,
  bodyContent = '',
  ogType = 'website',
  publishedTime = null,
  modifiedTime = null,
  author = 'CodeLABS JMIT',
  tags = [],
  schemaJson = null,
  noIndex = false
}) {
  const fullTitle = title.includes('CodeLABS') ? title : `${title} • CodeLABS JMIT`;
  const imageType = image.endsWith('.jpg') || image.endsWith('.jpeg') ? 'image/jpeg' : (image.endsWith('.svg') ? 'image/svg+xml' : 'image/png');
  const robotsDirective = noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const defaultGraphSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://thecodelabs.org/#website",
        "url": "https://thecodelabs.org/",
        "name": "CodeLABS JMIT",
        "alternateName": ["CodeLABS", "CodeLABS Technical Club", "The CodeLABS Organization"],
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
  };

  const activeSchema = schemaJson || defaultGraphSchema;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullTitle}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="${robotsDirective}">
  <link rel="canonical" href="${url}">
  <link rel="icon" type="image/png" href="https://thecodelabs.org/assets/favicon.png">

  <!-- Open Graph / WhatsApp / Facebook -->
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="CodeLABS JMIT">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:secure_url" content="${image}">
  <meta property="og:image:type" content="${imageType}">
  <meta property="og:image:width" content="${imageWidth}">
  <meta property="og:image:height" content="${imageHeight}">
  <meta property="og:image:alt" content="${fullTitle}">
  <link rel="image_src" href="${image}">
  ${publishedTime ? `<meta property="article:published_time" content="${publishedTime}">` : ''}
  ${modifiedTime ? `<meta property="article:modified_time" content="${modifiedTime}">` : ''}
  ${author ? `<meta property="article:author" content="${author}">` : ''}
  ${Array.isArray(tags) ? tags.map(t => `<meta property="article:tag" content="${t}">`).join('\n  ') : ''}

  <!-- Twitter / X -->
  <meta property="twitter:card" content="${cardType}">
  <meta property="twitter:url" content="${url}">
  <meta property="twitter:title" content="${fullTitle}">
  <meta property="twitter:description" content="${description}">
  <meta property="twitter:image" content="${image}">

  <!-- Schema.org JSON-LD -->
  <script type="application/ld+json">
  ${JSON.stringify(activeSchema, null, 2)}
  </script>
</head>
<body style="background:#141413;color:#faf9f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Oxygen,Ubuntu,Cantarell,sans-serif;padding:2rem;max-width:850px;margin:0 auto;line-height:1.7;">
  <header style="margin-bottom:2rem;">
    <a href="https://thecodelabs.org" style="color:#e27d60;text-decoration:none;font-weight:700;font-size:1.1rem;">&larr; Back to CodeLABS</a>
  </header>
  <h1>${fullTitle}</h1>
  ${bodyContent ? bodyContent : `<p style="font-size:1.15rem;color:#b0aea5;">${description}</p>`}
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
  <url>
    <loc>${baseUrl}/legal</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/legal/privacy</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/legal/terms</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/legal/copyright</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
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
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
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
    title: 'Members, Council & Domain Heads',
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

  try {
    await connectDB();
    const Article = require('../server/models/Article');
    
    // Universal dynamic lookup: match by slug (case-insensitive), customId (case-insensitive), or _id
    const escapedId = id.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    const queryConditions = [
      { slug: new RegExp(`^${escapedId}$`, 'i') },
      { customId: new RegExp(`^${escapedId}$`, 'i') }
    ];
    if (mongoose.Types.ObjectId.isValid(id)) {
      queryConditions.push({ _id: id });
    }

    const article = await Article.findOne({ $or: queryConditions }).lean();

    if (!article) {
      // Explicit 404 prevents Google Search "Soft 404" errors
      res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(renderMetaHTML({
        title: 'Article Not Found • CodeLABS',
        description: 'The requested article, announcement, or dispatch was not found.',
        url: `https://thecodelabs.org/news/${id}`,
        noIndex: true,
        bodyContent: '<div style="text-align:center;padding:3rem 1rem;"><h2>404 • Announcement Not Found</h2><p style="color:#b0aea5;">The requested article could not be located in our official archives.</p></div>'
      }));
    }

    const articleTitle = article.title || 'Official Announcement';
    const plainText = (article.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const description = article.summary || (plainText ? plainText.slice(0, 160) : 'Official technical notice and dispatch from CodeLABS at JMIT Radaur.');
    
    let image = 'https://thecodelabs.org/assets/banner.png';
    if (article.image) {
      image = article.image.startsWith('http') ? article.image : `https://thecodelabs.org${article.image.startsWith('/') ? '' : '/'}${article.image}`;
    }

    const publishDate = new Date(article.date || article.createdAt || Date.now()).toISOString();
    const modifiedDate = new Date(article.updatedAt || article.date || article.createdAt || Date.now()).toISOString();
    const articleSlug = article.slug || article.customId || id;
    const articleUrl = `https://thecodelabs.org/news/${articleSlug}`;

    const tagsList = Array.isArray(article.tags) ? article.tags : [];
    const formattedTags = tagsList.map(t => `<span style="display:inline-block;background:#242321;border:1px solid #33322e;color:#b0aea5;padding:3px 10px;border-radius:4px;font-size:0.85rem;margin-right:8px;margin-bottom:8px;">#${t}</span>`).join('');

    const schemaJson = {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      "headline": articleTitle,
      "description": description,
      "image": [image],
      "datePublished": publishDate,
      "dateModified": modifiedDate,
      "author": {
        "@type": "Organization",
        "name": "CodeLABS",
        "url": "https://thecodelabs.org"
      },
      "publisher": {
        "@type": "EducationalOrganization",
        "name": "CodeLABS",
        "url": "https://thecodelabs.org",
        "logo": {
          "@type": "ImageObject",
          "url": "https://thecodelabs.org/assets/logo.png"
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": articleUrl
      }
    };

    const formattedDate = new Date(publishDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const bodyContent = `
      <article>
        <header style="margin-bottom:1.5rem;border-bottom:1px solid #2e2d29;padding-bottom:1rem;">
          <time datetime="${publishDate}" style="color:#e27d60;font-size:0.95rem;font-weight:600;">Published: ${formattedDate}</time>
          ${tagsList.length ? `<div style="margin-top:0.75rem;">${formattedTags}</div>` : ''}
        </header>
        ${article.image ? `<div style="margin-bottom:2rem;"><img src="${image}" alt="${articleTitle}" style="max-width:100%;height:auto;border-radius:8px;border:1px solid #2e2d29;" /></div>` : ''}
        <div style="font-size:1.05rem;line-height:1.75;color:#e8e6df;">
          ${article.content || `<p>${description}</p>`}
        </div>
      </article>
    `;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(renderMetaHTML({
      title: articleTitle,
      description,
      url: articleUrl,
      image,
      cardType: 'summary_large_image',
      imageWidth: 1200,
      imageHeight: 630,
      ogType: 'article',
      publishedTime: publishDate,
      modifiedTime: modifiedDate,
      author: 'CodeLABS JMIT',
      tags: tagsList,
      schemaJson,
      bodyContent
    }));
  } catch (err) {
    console.error('[Article Dynamic Crawler Notice]', err.message);
    res.status(500).setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(renderMetaHTML({
      title: 'CodeLABS Newsroom',
      description: 'Official announcements and notices from CodeLABS JMIT Radaur.',
      url: `https://thecodelabs.org/news/${id}`,
      noIndex: true,
      bodyContent: '<h1>Temporary Notice</h1><p>Please check back shortly or visit our homepage.</p>'
    }));
  }
});

// 0. Homepage Route Open Graph & SEO (bot SSR)
app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    title: 'CodeLABS JMIT • Technical & Computing Club • JMIT Radaur',
    description: 'Official student computing club of JMIT Radaur. Empowering engineering students across AI & ML, Fullstack Development, and Data Structures & Algorithms.',
    url: 'https://thecodelabs.org/',
    image: 'https://thecodelabs.org/assets/favicon-wa.png',
    cardType: 'summary',
    imageWidth: 120,
    imageHeight: 120,
    bodyContent: `
      <h1>CodeLABS JMIT — Technical &amp; Computing Club</h1>
      <p>Official Technical &amp; Computing Club of Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, Haryana.</p>
      <h2>Core Engineering Domains</h2>
      <ul>
        <li><a href="https://thecodelabs.org/domains#domain-ai">AI &amp; Machine Learning</a></li>
        <li><a href="https://thecodelabs.org/domains#domain-dev">Fullstack Development (MERN &amp; Java)</a></li>
        <li><a href="https://thecodelabs.org/domains#domain-dsa">Technical DSA &amp; Competitive Programming</a></li>
      </ul>
      <nav>
        <a href="https://thecodelabs.org/members">Members &amp; Heads</a> |
        <a href="https://thecodelabs.org/events">Events</a> |
        <a href="https://thecodelabs.org/news">Newsroom</a> |
        <a href="https://thecodelabs.org/verify">Verify Credentials</a>
      </nav>
    `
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

// 7. Legal, Privacy Policy & Terms Route Open Graph & SEO
app.get(['/legal', '/legal/:section'], (req, res) => {
  const section = String(req.params.section || '').toLowerCase();
  const metaBySection = {
    privacy: {
      title: 'Privacy Policy',
      description: 'Privacy Policy for thecodelabs.org covering public portal usage, credential verification, analytics, and enquiry communications.',
      url: 'https://thecodelabs.org/legal/privacy'
    },
    terms: {
      title: 'Terms & Conditions',
      description: 'Terms & Conditions for thecodelabs.org covering institutional authorization under CSE Department JMIT, events, verification, disclaimers, and CodeLABS AI enquiries.',
      url: 'https://thecodelabs.org/legal/terms'
    },
    copyright: {
      title: 'Copyright Infringement & DMCA Policy',
      description: 'Official Copyright Infringement and DMCA Policy for CodeLABS JMIT Radaur, recognizing the Indian Copyright Act, 1957 and US DMCA notice procedures.',
      url: 'https://thecodelabs.org/legal/copyright'
    },
    dmca: {
      title: 'Copyright Infringement & DMCA Policy',
      description: 'Official Copyright Infringement and DMCA Policy for CodeLABS JMIT Radaur, recognizing the Indian Copyright Act, 1957 and US DMCA notice procedures.',
      url: 'https://thecodelabs.org/legal/copyright'
    }
  };
  const chosen = metaBySection[section] || {
    title: 'Legal',
    description: 'Official Privacy Policy and Terms & Conditions for thecodelabs.org (CodeLABS, an authorized technical club under the CSE Department, JMIT Radaur).',
    url: 'https://thecodelabs.org/legal'
  };

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderMetaHTML({
    ...chosen,
    image: 'https://thecodelabs.org/assets/favicon-wa.png',
    cardType: 'summary',
    imageWidth: 120,
    imageHeight: 120,
    bodyContent: `
      <h1>${chosen.title} • CodeLABS JMIT</h1>
      <p>${chosen.description}</p>
      <nav>
        <a href="https://thecodelabs.org/legal">Legal Overview</a> |
        <a href="https://thecodelabs.org/legal/privacy">Privacy Policy</a> |
        <a href="https://thecodelabs.org/legal/terms">Terms &amp; Conditions</a> |
        <a href="https://thecodelabs.org/legal/copyright">Copyright &amp; DMCA</a>
      </nav>
    `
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

