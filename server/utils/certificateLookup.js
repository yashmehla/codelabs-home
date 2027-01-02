const Certificate = require('../models/Certificate');
const { safeDecodeURIComponent } = require('./security');

function buildHyphenFlexibleRegex(compactUpper) {
  const escapedChars = compactUpper
    .split('')
    .map((ch) => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${escapedChars.join('-*')}$`, 'i');
}

async function findCertificatesByQuery(rawParam) {
  const cleanInput = safeDecodeURIComponent(String(rawParam || '')).trim().slice(0, 120);
  if (!cleanInput) return { certificate: null, matches: [] };

  const upper = cleanInput.toUpperCase();
  const byCertId = await Certificate.findOne({ certificateId: upper, isActive: true }).lean();
  if (byCertId) {
    return { certificate: byCertId, matches: [byCertId] };
  }

  const compact = upper.replace(/[-\s]+/g, '');
  if (compact.length >= 4 && compact.length <= 40 && /^[A-Z0-9]+$/.test(compact)) {
    const idCandidates = [buildHyphenFlexibleRegex(compact)];
    if (!compact.startsWith('CL')) {
      idCandidates.push(buildHyphenFlexibleRegex(`CL${compact}`));
    }
    const byFlexibleId = await Certificate.findOne({
      certificateId: { $in: idCandidates },
      isActive: true
    }).lean();
    if (byFlexibleId) {
      return { certificate: byFlexibleId, matches: [byFlexibleId] };
    }
  }

  const escaped = cleanInput.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const byRoll = await Certificate.find({
    rollNumber: new RegExp(`^${escaped}$`, 'i'),
    isActive: true
  })
    .sort({ createdAt: -1, issueDate: -1 })
    .lean();

  if (byRoll.length > 0) {
    return { certificate: byRoll[0], matches: byRoll };
  }

  return { certificate: null, matches: [] };
}

module.exports = {
  buildHyphenFlexibleRegex,
  findCertificatesByQuery
};
