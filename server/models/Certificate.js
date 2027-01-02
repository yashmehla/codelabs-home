const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  studentName: {
    type: String,
    required: true,
    trim: true
  },
  rollNumber: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  eventOrDomain: {
    type: String,
    required: true,
    trim: true
  },
  roleOrRank: {
    type: String,
    default: 'Participant',
    trim: true
  },
  certificateType: {
    type: String,
    enum: ['achievement', 'participation'],
    default: 'achievement'
  },
  track: {
    type: String,
    default: 'General / Club Event',
    trim: true
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  issuer: {
    type: String,
    default: 'CodeLABS Executive Council • JMIT Radaur',
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    type: Map,
    of: String,
    default: {}
  }
}, {
  timestamps: true
});

certificateSchema.index({ isActive: 1, createdAt: -1 });
certificateSchema.index({ rollNumber: 1, isActive: 1 });

module.exports = mongoose.model('Certificate', certificateSchema);
