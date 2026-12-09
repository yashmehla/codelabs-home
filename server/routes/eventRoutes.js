const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { requirePermission } = require('../middleware/auth');
const requireEventsAccess = requirePermission('events');

// GET /api/events - List club events with Lean Query & CDN Caching
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 }).lean();
    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=20');
    }
    res.json({ success: true, count: events.length, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/events/:id - Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
    }
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/events - Create new event (Admin Protected)
router.post('/', requireEventsAccess, async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      status,
      date,
      time,
      venue,
      location,
      mode,
      speaker,
      registrationLink,
      registrationUrl,
      portalUrl
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Event title and description are required.'
      });
    }

    const regLink = registrationLink || registrationUrl || '';
    const loc = venue || location || 'Seminar Hall 317, Top Floor, CSE Deptt., JMIT';

    const event = await Event.create({
      title: title.trim(),
      category: (category && String(category).trim()) || 'WORKSHOP',
      description: description.trim(),
      status: status || 'UPCOMING',
      date: date !== undefined && date !== null ? String(date).trim() : '',
      time: time !== undefined && time !== null ? String(time).trim() : '',
      venue: loc,
      location: loc,
      mode: mode || 'In-Person',
      speaker: speaker || '',
      registrationLink: regLink,
      registrationUrl: regLink,
      portalUrl: portalUrl ? String(portalUrl).trim() : ''
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data: event
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/events/:id - Update event (Admin Protected)
router.put('/:id', requireEventsAccess, async (req, res) => {
  try {
    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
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
    res.status(500).json({ success: false, message: error.message });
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
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
