const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    required: true
  },
  badge: {
    type: String,
    required: true
  },
  domain: {
    type: String,
    enum: ['mentors', 'convenors', 'dev', 'ai', 'dsa', 'members'],
    required: true
  },
  avatar: {
    type: String,
    default: '/assets/avatars/avatar-placeholder.png'
  },
  bio: {
    type: String,
    default: ''
  },
  socials: {
    github: { type: String, default: 'https://github.com/codelabs-club' },
    linkedin: { type: String, default: 'https://linkedin.com' }
  },
  order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Member', memberSchema);
