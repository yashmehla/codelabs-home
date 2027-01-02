const express = require('express');
const router = express.Router();
const Article = require('../models/Article');
const authenticateAdmin = require('../middleware/auth');
const { requirePermission } = require('../middleware/auth');
const { getImageKitKey, uploadBufferToImageKit, deleteFileFromImageKit } = require('../utils/imagekit');
const { cleanString, clampInt, sanitizeUrl, getSafeErrorMessage } = require('../utils/security');
const requireNewsAccess = requirePermission('news');

// Helper to safely escape special characters in regex search inputs
const escapeRegex = (text) => {
  return typeof text === 'string' ? text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&') : '';
};

// Helper to resolve tag/category accurately from any document structure
const resolveCategory = (doc) => {
  if (!doc) return 'ANNOUNCEMENT';
  if (doc.category && doc.category.trim()) return doc.category.trim().toUpperCase();
  if (doc.tags && Array.isArray(doc.tags) && doc.tags.length > 0) {
    const firstTag = doc.tags.find(t => t && t.trim() !== '');
    if (firstTag) return firstTag.trim().toUpperCase();
  }
  if (typeof doc.tags === 'string' && doc.tags.trim()) {
    return doc.tags.split(',')[0].trim().toUpperCase();
  }
  if (doc.tag && doc.tag.trim()) return doc.tag.trim().toUpperCase();
  return 'ANNOUNCEMENT';
};

// GET /api/articles - Public feed with Edge CDN Caching & Lean Field Projection
router.get('/', async (req, res) => {
  try {
    const page = clampInt(req.query.page, { min: 1, max: 1000, fallback: 1 });
    const limit = clampInt(req.query.limit, { min: 1, max: 50, fallback: 9 });
    const search = cleanString(req.query.search, 120);

    let query = {};
    if (search) {
      const safeSearch = escapeRegex(search);
      query = {
        $or: [
          { title: { $regex: safeSearch, $options: 'i' } },
          { summary: { $regex: safeSearch, $options: 'i' } },
          { content: { $regex: safeSearch, $options: 'i' } },
          { tags: { $regex: safeSearch, $options: 'i' } },
          { category: { $regex: safeSearch, $options: 'i' } }
        ]
      };
    }

    const [total, rawArticles] = await Promise.all([
      Article.countDocuments(query),
      Article.find(query)
        .select('title summary customId image category date tags author createdAt')
        .sort({ date: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
    ]);

    const articles = rawArticles.map(art => {
      const category = resolveCategory(art);
      return {
        ...art,
        category,
        coverImage: art.image || art.coverImage || '/assets/banner.png',
        slug: art.customId || art.slug || art._id
      };
    });


    // Edge CDN Caching Headers (bypass when _t cache-buster is passed)
    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=20');
    }

    res.json({
      success: true,
      data: articles,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit) || 1,
        limit
      }
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving articles.' });
  }
});

// GET /api/articles/:id - Single article with Edge CDN Caching
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let article = null;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      article = await Article.findById(id).lean();
    }
    if (!article) {
      article = await Article.findOne({ customId: id }).lean();
    }

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found.' });
    }

    const category = resolveCategory(article);
    const formattedArticle = {
      ...article,
      category,
      coverImage: article.image || article.coverImage || '/assets/banner.png',
      slug: article.customId || article.slug || article._id
    };

    // Find 3 related dispatches
    const relatedDocs = await Article.find({ _id: { $ne: article._id } })
      .sort({ date: -1, createdAt: -1 })
      .limit(3)
      .select('title date customId image coverImage tags category')
      .lean();

    const related = relatedDocs.map(rel => ({
      ...rel,
      category: resolveCategory(rel),
      coverImage: rel.image || rel.coverImage || '/assets/banner.png',
      slug: rel.customId || rel._id
    }));

    // Edge CDN Caching Headers
    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
    }

    res.json({
      success: true,
      data: formattedArticle,
      related
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving article.' });
  }
});

// POST /api/articles/verify-admin - Check admin authentication against process.env.ADMIN_SECRET_KEY
router.post('/verify-admin', authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    message: 'Administrative credentials authenticated successfully.',
    user: req.adminUser
  });
});

// POST /api/articles/upload-image - Upload newsroom banner image to ImageKit using IMAGEAPI secret (Admin Protected)
router.post('/upload-image', requireNewsAccess, async (req, res) => {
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
      fileName || `newsroom-${Date.now()}.jpg`,
      imageApiKey,
      '/CodeLABS/Newsroom'
    );

    res.json({
      success: true,
      url: ikData.url,
      fileId: ikData.fileId || '',
      name: ikData.name || ikData.safeFileName
    });
  } catch (error) {
    console.error('[POST /api/articles/upload-image]', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: getSafeErrorMessage(error, 'Failed to upload image to ImageKit.')
    });
  }
});

// DELETE /api/articles/upload-image/:fileId - Delete uploaded newsroom image from ImageKit (Admin Protected)
router.delete('/upload-image/:fileId', requireNewsAccess, async (req, res) => {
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

    await deleteFileFromImageKit(fileId, imageApiKey, '/CodeLABS/Newsroom');
    res.json({ success: true, message: 'Uploaded image deleted from ImageKit.' });
  } catch (error) {
    console.error('[DELETE /api/articles/upload-image]', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: getSafeErrorMessage(error, 'Failed to delete image from ImageKit.')
    });
  }
});

// POST /api/articles - Protected Admin Create
router.post('/', requireNewsAccess, async (req, res) => {
  try {
    const { title, content, image, coverImage, summary, tags, category, author, customId, slug } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }

    const rawImage = image !== undefined ? image : coverImage;
    const finalImage = sanitizeUrl(rawImage, { allowMailto: false, allowRelative: true });
    const finalCategory = (category || (tags && tags[0]) || 'ANNOUNCEMENT').toUpperCase();
    const finalTags = Array.isArray(tags) && tags.length > 0 
      ? tags 
      : [finalCategory, 'CodeLABS', 'JMIT'];
    
    // Ensure finalCategory is at the beginning of tags
    if (finalTags[0] !== finalCategory) {
      finalTags.unshift(finalCategory);
    }

    const generatedId = slug || customId || `article_${Date.now()}_${title.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 20)}`;

    const newArticle = new Article({
      customId: generatedId,
      title,
      summary: summary || '',
      content,
      image: finalImage,
      category: finalCategory,
      tags: finalTags,
      author: author || 'Executive Council',
      date: new Date()
    });

    const savedArticle = await newArticle.save();

    res.status(201).json({
      success: true,
      message: 'Article published successfully.',
      data: savedArticle
    });
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({ success: false, message: 'Failed to create article.' });
  }
});

// PUT /api/articles/:id - Protected Admin Update
router.put('/:id', requireNewsAccess, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, image, coverImage, summary, tags, category, author, slug, customId } = req.body;

    let article = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      article = await Article.findById(id);
    }
    if (!article) {
      article = await Article.findOne({ customId: id });
    }

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found for update.' });
    }

    if (title) article.title = title;
    if (content) article.content = content;
    if (summary !== undefined) article.summary = summary;
    if (image !== undefined || coverImage !== undefined) {
      const rawImage = image !== undefined ? image : coverImage;
      article.image = sanitizeUrl(rawImage, { allowMailto: false, allowRelative: true });
    }
    
    const finalCategory = (category || (tags && tags[0]) || article.category || 'ANNOUNCEMENT').toUpperCase();
    article.category = finalCategory;

    if (tags && Array.isArray(tags)) {
      article.tags = tags;
    } else {
      article.tags = [finalCategory, 'CodeLABS', 'JMIT'];
    }

    if (author) article.author = author;
    if (slug || customId) article.customId = slug || customId;
    article.updatedAt = new Date();

    const updated = await article.save();

    res.json({
      success: true,
      message: 'Article updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({ success: false, message: 'Failed to update article.' });
  }
});

// DELETE /api/articles/:id - Protected Admin Delete
router.delete('/:id', requireNewsAccess, async (req, res) => {
  try {
    const { id } = req.params;

    let deleted = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      deleted = await Article.findByIdAndDelete(id);
    }
    if (!deleted) {
      deleted = await Article.findOneAndDelete({ customId: id });
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Article not found for deletion.' });
    }

    res.json({
      success: true,
      message: 'Article deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({ success: false, message: 'Failed to delete article.' });
  }
});

module.exports = router;
