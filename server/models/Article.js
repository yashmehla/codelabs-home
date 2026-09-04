const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  customId: {
    type: String,
    unique: true,
    required: true,
    default: () => `article_${Date.now()}`
  },
  title: {
    type: String,
    required: [true, 'Article title is required'],
    trim: true
  },
  summary: {
    type: String,
    default: ''
  },
  content: {
    type: String,
    required: [true, 'Article content is required']
  },
  image: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    default: Date.now
  },
  tags: {
    type: [String],
    default: ['CodeLABS', 'Engineering', 'JMIT']
  },
  author: {
    type: String,
    default: 'CodeLABS Editorial'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Backward compatibility virtuals
articleSchema.virtual('coverImage').get(function() {
  return this.image || '/assets/banner.png';
});

articleSchema.virtual('slug').get(function() {
  return this.customId;
});

articleSchema.virtual('category').get(function() {
  return (this.tags && this.tags[0]) || 'ANNOUNCEMENT';
});

// Calculate reading time in minutes
articleSchema.virtual('readingTime').get(function() {
  if (!this.content) return 1;
  const clean = this.content.replace(/<[^>]*>/g, ' ');
  const words = clean.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
});

module.exports = mongoose.model('Article', articleSchema);
