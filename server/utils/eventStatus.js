const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Returns current wall-clock date ('YYYY-MM-DD') and minutes since midnight in IST (UTC+05:30).
 */
function getIstNowParts(nowMs = Date.now()) {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return {
    dateStr: `${y}-${m}-${d}`,
    minutes: ist.getUTCHours() * 60 + ist.getUTCMinutes()
  };
}

/**
 * Extracts 'YYYY-MM-DD' from an event's date field, or null if TBA / Coming Soon / unparseable.
 */
function extractEventDateStr(dateInput) {
  if (!dateInput) return null;
  const raw = String(dateInput).trim();
  if (!raw || /coming\s*soon|tba/i.test(raw)) return null;

  const ymdMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymdMatch) {
    return `${ymdMatch[1]}-${ymdMatch[2]}-${ymdMatch[3]}`;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  const ist = new Date(parsed.getTime() + IST_OFFSET_MS);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parses a single clock token like "2:00 PM", "14:30", or "9 AM" into minutes since midnight.
 */
function parseTimeTokenToMinutes(token) {
  if (!token) return null;
  const match = String(token).trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const mins = match[2] ? Number(match[2]) : 0;
  const meridiem = match[3] ? match[3].toLowerCase() : null;

  if (mins < 0 || mins > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === 'pm' && hours !== 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return hours * 60 + mins;
}

/**
 * Parses an event time string (e.g. "2:00 PM - 4:00 PM" or "10:30 AM") into IST start/end minutes.
 */
function parseEventTimeRange(timeInput) {
  if (!timeInput || /tba|soon/i.test(String(timeInput))) {
    return { startMinutes: null, endMinutes: null };
  }
  const parts = String(timeInput)
    .replace(/\bIST\b/gi, '')
    .split(/\s*(?:-|–|—|\bto\b)\s*/i)
    .map(p => p.trim())
    .filter(Boolean);

  if (parts.length === 0) return { startMinutes: null, endMinutes: null };
  const startMinutes = parseTimeTokenToMinutes(parts[0]);
  const endMinutes = parts.length > 1 ? parseTimeTokenToMinutes(parts[1]) : null;
  return { startMinutes, endMinutes };
}

/**
 * Resolves the effective status of an event based on IST date/time.
 * - Preserves POSTPONED, COMPLETED, and events without a valid date.
 * - Transitions UPCOMING / REGISTRATION OPEN -> ONGOING on the event date (respecting time range if present) -> COMPLETED after.
 */
function resolveEventStatus(evt, nowMs = Date.now()) {
  const currentStatus = (evt && evt.status ? String(evt.status).trim().toUpperCase() : 'UPCOMING') || 'UPCOMING';
  if (currentStatus === 'POSTPONED' || currentStatus === 'COMPLETED') {
    return currentStatus;
  }

  const eventDateStr = extractEventDateStr(evt && evt.date);
  if (!eventDateStr) {
    return currentStatus;
  }

  const ist = getIstNowParts(nowMs);
  if (eventDateStr > ist.dateStr) {
    return currentStatus;
  }
  if (eventDateStr < ist.dateStr) {
    return 'COMPLETED';
  }

  // eventDateStr === ist.dateStr (today in IST)
  const { startMinutes, endMinutes } = parseEventTimeRange(evt && evt.time);
  if (startMinutes !== null) {
    if (ist.minutes < startMinutes) {
      return currentStatus;
    }
    if (endMinutes !== null && endMinutes >= startMinutes && ist.minutes > endMinutes) {
      return 'COMPLETED';
    }
    return 'ONGOING';
  }

  return 'ONGOING';
}

module.exports = {
  getIstNowParts,
  extractEventDateStr,
  parseEventTimeRange,
  resolveEventStatus
};
