const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    default: 'WORKSHOP',
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    default: 'UPCOMING',
    trim: true
  },
  date: {
    type: String,
    default: '',
    trim: true
  },
  time: {
    type: String,
    default: ''
  },
  venue: {
    type: String,
    default: 'Seminar Hall 317, Top Floor, CSE Deptt., JMIT'
  },
  location: {
    type: String,
    default: 'CSE Department Labs, JMIT Radaur'
  },
  mode: {
    type: String,
    default: 'In-Person'
  },
  speaker: {
    type: String,
    default: ''
  },
  registrationLink: {
    type: String,
    default: ''
  },
  registrationUrl: {
    type: String,
    default: ''
  },
  portalUrl: {
    type: String,
    default: '',
    trim: true
  }
}, {
  timestamps: true
});

eventSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Event', eventSchema);

