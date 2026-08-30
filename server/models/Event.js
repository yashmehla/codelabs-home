const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'WORKSHOP'
  },
  description: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Coming Soon', 'Registration Open', 'Live', 'Completed'],
    default: 'Coming Soon'
  },
  date: {
    type: String,
    default: 'September 2026'
  },
  location: {
    type: String,
    default: 'CSE Department Labs, JMIT Radaur'
  },
  registrationUrl: {
    type: String,
    default: 'https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', eventSchema);
