const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { requirePermission } = require('../middleware/auth');
const { resolveEventStatus } = require('../utils/eventStatus');
const requireEventsAccess = requirePermission('events');

// GET /api/events - List club events with Lean Query, IST auto-status sync & CDN Caching
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 }).lean();
    const bulkOps = [];
    const syncedEvents = events.map(evt => {
      const nextStatus = resolveEventStatus(evt);
      if (nextStatus !== (evt.status || 'UPCOMING')) {
        bulkOps.push({
          updateOne: {
            filter: { _id: evt._id },
            update: { $set: { status: nextStatus } }
          }
        });
        return { ...evt, status: nextStatus };
      }
      return evt;
    });

    if (bulkOps.length > 0) {
      await Event.bulkWrite(bulkOps).catch(err => console.error('Event status auto-sync failed:', err));
    }

    if (req.query._t) {
      res.set('Cache-Control', 'no-store');
    } else {
      res.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=20');
    }
    res.json({ success: true, count: syncedEvents.length, data: syncedEvents });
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
    const nextStatus = resolveEventStatus(event);
    if (nextStatus !== (event.status || 'UPCOMING')) {
      event.status = nextStatus;
      await Event.updateOne({ _id: event._id }, { $set: { status: nextStatus } }).catch(err =>
        console.error('Event status auto-sync failed:', err)
      );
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
    const loc = (venue || location || '').trim();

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
