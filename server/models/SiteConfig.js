const mongoose = require('mongoose');

const tickerItemSchema = new mongoose.Schema(
  {
    badge: { type: String, default: '', trim: true, maxlength: 24 },
    text: { type: String, required: true, trim: true, maxlength: 240 },
    link: { type: String, default: '', trim: true, maxlength: 500 },
    active: { type: Boolean, default: true }
  },
  { _id: false }
);

const showcaseProjectSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true, maxlength: 80 },
    subtext: { type: String, default: '', trim: true, maxlength: 60 },
    logoUrl: { type: String, required: true, trim: true, maxlength: 1000 },
    redirectUrl: { type: String, default: '', trim: true, maxlength: 500 },
    active: { type: Boolean, default: true }
  },
  { _id: false }
);

const partnerLogoSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true, maxlength: 80 },
    logoUrl: { type: String, required: true, trim: true, maxlength: 1000 },
    redirectUrl: { type: String, default: '', trim: true, maxlength: 500 },
    active: { type: Boolean, default: true }
  },
  { _id: false }
);

const siteConfigSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'default' },
    tickerEnabled: { type: Boolean, default: true },
    tickerItems: { type: [tickerItemSchema], default: [] },
    showcaseEnabled: { type: Boolean, default: true },
    showcaseLabel: { type: String, default: 'ECOSYSTEM & PROJECTS', trim: true, maxlength: 80 },
    showcaseProjects: { type: [showcaseProjectSchema], default: [] },
    partnerShowcaseEnabled: { type: Boolean, default: true },
    partnerShowcaseLabel: { type: String, default: 'PARTNERS & SUPPORTERS', trim: true, maxlength: 80 },
    partnerProjects: { type: [partnerLogoSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.models.SiteConfig || mongoose.model('SiteConfig', siteConfigSchema);
