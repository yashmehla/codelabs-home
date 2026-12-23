const express = require('express');
const crypto = require('crypto');
const Certificate = require('../models/Certificate');
const Event = require('../models/Event');
const Member = require('../models/Member');
const { resolveEventStatus } = require('../utils/eventStatus');

const AGENT_KEY_SALT = '83515d5ab1ef1313301038cc24446c73';
const AGENT_KEY_HASH = '4d57ad4e6a616a42c0a2636efc5220a1ce6e1749c118e3df53e4f174cb88624c';

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

function extractProvidedKey(req) {
  const auth = String(req.headers?.authorization || '');
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return String(req.query?.key || req.headers?.['x-api-key'] || bearer || '').trim();
}

function hasAgentKeyParam(req) {
  return Boolean(
    req.query?.key !== undefined ||
    req.headers?.['x-api-key'] !== undefined
  );
}

function verifyAgentApiKey(req) {
  const provided = extractProvidedKey(req);
  if (!provided) return false;

  const envOverride = String(process.env.AGENT_API_KEY || '').trim();
  if (envOverride && timingSafeEqualStr(provided, envOverride)) {
    return true;
  }

  const candidateHash = crypto
    .createHash('sha256')
    .update(`${AGENT_KEY_SALT}:${provided}`)
    .digest('hex');

  return timingSafeEqualStr(candidateHash, AGENT_KEY_HASH);
}

function setPlainTextHeaders(res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
}

function buildHyphenFlexibleRegex(compactUpper) {
  const escapedChars = compactUpper
    .split('')
    .map((ch) => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${escapedChars.join('-*')}$`, 'i');
}

async function findCertificatesForAgent(rawParam) {
  const cleanInput = decodeURIComponent(String(rawParam || '')).trim();
  if (!cleanInput) return [];

  const upper = cleanInput.toUpperCase();
  const byCertId = await Certificate.findOne({ certificateId: upper, isActive: true }).lean();
  if (byCertId) return [byCertId];

  const compact = upper.replace(/[-\s]+/g, '');
  if (compact.length >= 4 && /^[A-Z0-9]+$/.test(compact)) {
    const idCandidates = [buildHyphenFlexibleRegex(compact)];
    if (!compact.startsWith('CL')) {
      idCandidates.push(buildHyphenFlexibleRegex(`CL${compact}`));
    }
    const byFlexibleId = await Certificate.findOne({
      certificateId: { $in: idCandidates },
      isActive: true
    }).lean();
    if (byFlexibleId) return [byFlexibleId];
  }

  const escaped = cleanInput.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Certificate.find({
    rollNumber: new RegExp(`^${escaped}$`, 'i'),
    isActive: true
  })
    .sort({ createdAt: -1, issueDate: -1 })
    .lean();
}

function formatCertificateBlock(cert) {
  const issueDate = cert.issueDate ? new Date(cert.issueDate).toISOString().split('T')[0] : 'N/A';
  return [
    `Verification Status: VALID`,
    `Certificate ID: ${cert.certificateId || 'N/A'}`,
    `Recipient Name: ${cert.studentName || 'N/A'}`,
    `Roll Number: ${cert.rollNumber || 'N/A'}`,
    `Event / Domain: ${cert.eventOrDomain || 'N/A'}`,
    `Role / Achievement: ${cert.roleOrRank || 'N/A'}`,
    `Certificate Type: ${cert.certificateType || 'N/A'}`,
    `Track: ${cert.track || 'N/A'}`,
    `Issue Date: ${issueDate}`,
    `Issuer: ${cert.issuer || 'CodeLABS JMIT'}`
  ].join('\n');
}

async function handleAgentVerify(req, res) {
  setPlainTextHeaders(res);
  if (!verifyAgentApiKey(req)) {
    return res.status(401).send('Unauthorized: Invalid or missing API key.');
  }

  try {
    const rawId = String(
      req.params?.certId || req.query?.id || req.query?.certId || req.query?.certificateId || ''
    ).trim();

    if (!rawId) {
      return res.status(400).send('Bad Request: Missing certificate ID (?id=<CERTIFICATE_ID>).');
    }

    const matches = await findCertificatesForAgent(rawId);
    if (!matches || matches.length === 0) {
      return res.status(404).send(`Verification Status: NOT_FOUND\nQuery: ${rawId}\nMessage: No active certificate found.`);
    }

    if (matches.length === 1) {
      return res.status(200).send(formatCertificateBlock(matches[0]));
    }

    const blocks = matches.map((cert, idx) => `[Match ${idx + 1}/${matches.length}]\n${formatCertificateBlock(cert)}`);
    return res.status(200).send(blocks.join('\n\n---\n\n'));
  } catch (err) {
    console.error('[GET /api/verify]', err);
    return res.status(500).send('Error: Unable to verify certificate right now.');
  }
}

async function handleAgentEvents(req, res) {
  setPlainTextHeaders(res);
  if (!verifyAgentApiKey(req)) {
    return res.status(401).send('Unauthorized: Invalid or missing API key.');
  }

  try {
    const statusFilter = String(req.query?.status || '').trim().toUpperCase();
    const limitNum = Number.parseInt(String(req.query?.limit || ''), 10);

    const events = await Event.find().sort({ createdAt: -1 }).lean();
    let list = events.map((evt) => ({
      ...evt,
      resolvedStatus: resolveEventStatus(evt)
    }));

    if (statusFilter && ['UPCOMING', 'ONGOING', 'COMPLETED'].includes(statusFilter)) {
      list = list.filter((evt) => evt.resolvedStatus === statusFilter);
    }
    if (Number.isFinite(limitNum) && limitNum > 0) {
      list = list.slice(0, limitNum);
    }

    if (list.length === 0) {
      return res.status(200).send('Total Events: 0');
    }

    const blocks = list.map((evt, idx) => {
      const lines = [
        `[${idx + 1}] ${evt.title || 'Untitled Event'}`,
        `Status: ${evt.resolvedStatus}`,
        `Category: ${evt.category || 'EVENT'}`,
        `Date: ${evt.date || 'TBA'}`,
        `Time: ${evt.time || 'TBA'}`,
        `Venue / Mode: ${evt.venue || evt.location || evt.mode || 'JMIT Radaur'}`,
        `Summary: ${evt.description || ''}`
      ];
      if (evt.speaker) lines.push(`Speaker: ${evt.speaker}`);
      if (evt.registrationLink || evt.registrationUrl) {
        lines.push(`Registration: ${evt.registrationLink || evt.registrationUrl}`);
      }
      return lines.join('\n');
    });

    return res.status(200).send(`Total Events: ${list.length}\n\n${blocks.join('\n\n---\n\n')}`);
  } catch (err) {
    console.error('[GET /api/agent/events]', err);
    return res.status(500).send('Error: Unable to fetch events right now.');
  }
}

async function handleAgentMembers(req, res) {
  setPlainTextHeaders(res);
  if (!verifyAgentApiKey(req)) {
    return res.status(401).send('Unauthorized: Invalid or missing API key.');
  }

  try {
    const tierFilter = String(req.query?.tier || '').trim().toLowerCase();
    const domainFilter = String(req.query?.domain || '').trim().toLowerCase();

    const members = await Member.find({ isActive: { $ne: false } })
      .select('name role department tier tiers domain bio github linkedin profileLink order')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    let list = members;
    if (tierFilter) {
      list = list.filter((m) => {
        const tiers = Array.isArray(m.tiers) ? m.tiers.map((t) => String(t).toLowerCase()) : [];
        return String(m.tier || '').toLowerCase() === tierFilter || tiers.includes(tierFilter);
      });
    }
    if (domainFilter) {
      list = list.filter((m) => String(m.domain || '').toLowerCase().includes(domainFilter));
    }

    if (list.length === 0) {
      return res.status(200).send('Total Members: 0');
    }

    const blocks = list.map((m, idx) => {
      const lines = [
        `[${idx + 1}] ${m.name || 'Member'}`,
        `Role: ${m.role || 'Member'}`,
        `Department: ${m.department || 'N/A'}`,
        `Tier: ${Array.isArray(m.tiers) && m.tiers.length > 0 ? m.tiers.join(', ') : (m.tier || 'member')}`,
        `Domain: ${m.domain || 'N/A'}`
      ];
      if (m.bio) lines.push(`Bio: ${m.bio}`);
      if (m.github) lines.push(`GitHub: ${m.github}`);
      if (m.linkedin) lines.push(`LinkedIn: ${m.linkedin}`);
      return lines.join('\n');
    });

    return res.status(200).send(`Total Members: ${list.length}\n\n${blocks.join('\n\n---\n\n')}`);
  } catch (err) {
    console.error('[GET /api/agent/members]', err);
    return res.status(500).send('Error: Unable to fetch members right now.');
  }
}

const agentRouter = express.Router();
agentRouter.get('/verify', handleAgentVerify);
agentRouter.get('/verify/:certId', handleAgentVerify);
agentRouter.get('/events', handleAgentEvents);
agentRouter.get('/members', handleAgentMembers);

module.exports = {
  agentRouter,
  handleAgentVerify,
  handleAgentEvents,
  handleAgentMembers,
  hasAgentKeyParam
};
