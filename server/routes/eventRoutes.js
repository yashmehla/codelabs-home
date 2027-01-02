const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { requirePermission } = require('../middleware/auth');
const { resolveEventStatus } = require('../utils/eventStatus');
const { sanitizeUrl } = require('../utils/security');
const requireEventsAccess = requirePermission('events');

function pickEventFields(body) {
  const out = {};
  if (typeof body.title === 'string') out.title = body.title.trim().slice(0, 200);
  if (typeof body.category === 'string') out.category = body.category.trim().slice(0, 60) || 'WORKSHOP';
  if (typeof body.description === 'string') out.description = body.description.trim().slice(0, 3000);
  if (typeof body.status === 'string') out.status = body.status.trim().toUpperCase().slice(0, 40) || 'UPCOMING';
  if (typeof body.date === 'string') out.date = body.date.trim().slice(0, 80);
  if (typeof body.time === 'string') out.time = body.time.trim().slice(0, 80);
  if (typeof body.venue === 'string') out.venue = body.venue.trim().slice(0, 200);
  if (typeof body.location === 'string') out.location = body.location.trim().slice(0, 200);
  if (typeof body.mode === 'string') out.mode = body.mode.trim().slice(0, 60);
  if (typeof body.speaker === 'string') out.speaker = body.speaker.trim().slice(0, 160);
  if (typeof body.registrationLink === 'string') out.registrationLink = sanitizeUrl(body.registrationLink, { allowRelative: true });
  if (typeof body.registrationUrl === 'string') out.registrationUrl = sanitizeUrl(body.registrationUrl, { allowRelative: true });
  if (typeof body.portalUrl === 'string') out.portalUrl = sanitizeUrl(body.portalUrl, { allowRelative: true });
  return out;
}

// GET /api/events - List club events (computes IST status in memory, zero write side effects)
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 }).lean();
    const syncedEvents = events.map((evt) => ({
      ...evt,
      status: resolveEventStatus(evt)
    }));

    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=20');
    }
    res.json({ success: true, count: syncedEvents.length, data: syncedEvents });
  } catch (error) {
    console.error('[GET /api/events]', error);
    res.status(500).json({ success: false, message: 'Failed to load events.' });
  }
});

// GET /api/events/:id - Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    event.status = resolveEventStatus(event);
    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
    }
    res.json({ success: true, data: event });
  } catch (error) {
    console.error('[GET /api/events/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to load event.' });
  }
});

// POST /api/events - Create new event (Admin Protected)
router.post('/', requireEventsAccess, async (req, res) => {
  try {
    const fields = pickEventFields(req.body || {});
    if (!fields.title || !fields.description) {
      return res.status(400).json({
        success: false,
        message: 'Event title and description are required.'
      });
    }

    const regLink = fields.registrationLink || fields.registrationUrl || '';
    const loc = fields.venue || fields.location || '';

    const event = await Event.create({
      title: fields.title,
      category: fields.category || 'WORKSHOP',
      description: fields.description,
      status: fields.status || 'UPCOMING',
      date: fields.date || '',
      time: fields.time || '',
      venue: loc,
      location: loc,
      mode: fields.mode || 'In-Person',
      speaker: fields.speaker || '',
      registrationLink: regLink,
      registrationUrl: regLink,
      portalUrl: fields.portalUrl || ''
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data: event
    });
  } catch (error) {
    console.error('[POST /api/events]', error);
    res.status(500).json({ success: false, message: 'Failed to create event.' });
  }
});

// PUT /api/events/:id - Update event (Admin Protected)
router.put('/:id', requireEventsAccess, async (req, res) => {
  try {
    const fields = pickEventFields(req.body || {});
    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid update fields provided.' });
    }

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: fields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    res.json({
      success: true,
      message: 'Event updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('[PUT /api/events/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to update event.' });
  }
});

// DELETE /api/events/:id - Delete event (Admin Protected)
router.delete('/:id', requireEventsAccess, async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully.'
    });
  } catch (error) {
    console.error('[DELETE /api/events/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to delete event.' });
  }
});

module.exports = router;
