const express = require('express');
const router = express.Router();
const Article = require('../models/Article');
const authenticateAdmin = require('../middleware/auth');

// GET /api/articles - List with search & pagination
router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 9);
    const search = req.query.search ? req.query.search.trim() : '';

    let query = {};
    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const total = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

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
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/articles/:id - Get single article by customId or Mongo _id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let article = await Article.findOne({ customId: id });
    if (!article && id.match(/^[0-9a-fA-F]{24}$/)) {
      article = await Article.findById(id);
    }

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    // Get 3 related articles
    const related = await Article.find({ _id: { $ne: article._id } })
      .sort({ date: -1 })
      .limit(3);

    res.json({
      success: true,
      data: article,
      related
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/articles - Create article (Admin Protected)
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const { title, content, image, tags, customId } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const article = new Article({
      customId: customId || `article_${Date.now()}`,
      title,
      content,
      image: image || '',
      tags: tags || ['CodeLABS', 'Engineering', 'JMIT'],
      date: new Date()
    });

    await article.save();
    res.status(201).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/articles/:id - Update article in-place (Admin Protected)
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, image, tags } = req.body;

    let article = await Article.findOne({ customId: id });
    if (!article && id.match(/^[0-9a-fA-F]{24}$/)) {
      article = await Article.findById(id);
    }

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    if (title !== undefined) article.title = title;
    if (content !== undefined) article.content = content;
    if (image !== undefined) article.image = image;
    if (tags !== undefined) article.tags = tags;

    await article.save();
    res.json({ success: true, data: article, message: 'Article updated in-place' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/articles/:id - Permanent deletion (Admin Protected)
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    let article = await Article.findOneAndDelete({ customId: id });
    if (!article && id.match(/^[0-9a-fA-F]{24}$/)) {
      article = await Article.findByIdAndDelete(id);
    }

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.json({ success: true, message: 'Article permanently deleted from database' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
