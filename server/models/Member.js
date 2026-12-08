const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    default: 'B.Tech CSE • JMIT Radaur'
  },
  tier: {
    type: String,
    enum: ['mentor', 'exec', 'lead', 'head', 'member'],
    default: 'exec'
  },
  tiers: {
    type: [String],
    default: []
  },
  domain: {
    type: String,
    default: 'General'
  },
  bio: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: '/assets/avatar-placeholder.png'
  },
  github: {
    type: String,
    default: ''
  },
  linkedin: {
    type: String,
    default: ''
  },
  profileLink: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

memberSchema.index({ isActive: 1, order: 1 });
memberSchema.index({ tier: 1 });

module.exports = mongoose.model('Member', memberSchema);
