import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';
import { getEvents } from '../services/api';
import { setPageSEO } from '../utils/seo';
import { sanitizeUrl } from '../utils/safeUrl';

/**
 * Robust date parser that prevents UTC-offset shifts and formats cleanly
 */
function parseEventDate(dateStr) {
  if (!dateStr || String(dateStr).trim() === '' || /coming\s*soon/i.test(String(dateStr)) || /tba/i.test(String(dateStr))) {
    return {
      isComingSoon: true,
      month: 'SOON',
      day: '••',
      year: '',
      weekday: 'TBA',
      formatted: 'Coming Soon • Date to be announced'
    };
  }

  const raw = String(dateStr).trim();

  // 1. Matches YYYY-MM-DD format directly from datepickers
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return {
      isComingSoon: false,
      month: monthNames[m - 1] || 'TBA',
      day: String(d),
      year: String(y),
      weekday: weekdays[dateObj.getDay()] || 'TBA',
      formatted: `${weekdays[dateObj.getDay()]}, ${fullMonths[m - 1]} ${d}, ${y}`
    };
  }

  // 2. Fallback for ISO strings or date strings
  const parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) {
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return {
      isComingSoon: false,
      month: monthNames[parsed.getMonth()],
      day: String(parsed.getDate()),
      year: String(parsed.getFullYear()),
      weekday: weekdays[parsed.getDay()],
      formatted: parsed.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
    };
  }

  // 3. Fallback for custom strings
  return {
    isComingSoon: false,
    month: raw.substring(0, 4).toUpperCase(),
    day: '•',
    year: '',
    weekday: 'TBA',
    formatted: raw
  };
}

/**
 * Generate a direct Google Calendar add event URL
 */
function createGoogleCalendarUrl(evt) {
  const title = encodeURIComponent(evt.title || 'CodeLABS Technical Event');
  const details = encodeURIComponent(
    `${evt.description || ''}\n\nOrganized by CodeLABS • JMIT Radaur\nOfficial Portal: https://thecodelabs.org`
  );
  const location = encodeURIComponent(evt.venue || evt.location || 'CSE Dept., JMIT Radaur');

  let start = '20260925T083000Z';
  let end = '20260925T103000Z';

  if (evt.date && /^\d{4}-\d{2}-\d{2}$/.test(evt.date.trim())) {
    const cleanDate = evt.date.trim().replace(/-/g, '');
    start = `${cleanDate}T083000Z`;
    end = `${cleanDate}T103000Z`;
  }

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
}

/**
 * Download a standard .ics file for Apple Calendar, Outlook, and mobile apps
 */
function downloadIcsFile(evt) {
  const cleanDate = evt.date && /^\d{4}-\d{2}-\d{2}$/.test(evt.date.trim())
    ? evt.date.trim().replace(/-/g, '')
    : '20260925';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CodeLABS//Event Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `SUMMARY:${evt.title || 'CodeLABS Technical Event'}`,
    `DESCRIPTION:${(evt.description || '').replace(/\n/g, '\\n')}`,
    `LOCATION:${evt.venue || evt.location || 'CSE Department, JMIT Radaur'}`,
    `DTSTART:${cleanDate}T083000Z`,
    `DTEND:${cleanDate}T103000Z`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.setAttribute('download', `${(evt.title || 'codelabs-event').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function Events() {
  const [applyUrl, setApplyUrl] = useState('https://apply.codelabs.mxhl.in');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setApplyUrl(getApplyUrl());
    setPageSEO({
      title: 'Events, Hackathons & Technical Sprints',
      description: 'Explore upcoming workshops, competitive programming contests, hackathons, and guest engineering sessions at CodeLABS JMIT Radaur.',
      path: '/events'
    });
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await getEvents();
      if (res && res.data) {
        const list = Array.isArray(res.data) ? res.data : (res.data.events || []);
        setEvents(list);
      }
    } catch (err) {
      console.warn('Events fetch fallback to planning notice:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      {/* Events Claude Header */}
      <header className="section" style={{ padding: '2.25rem 0 0.85rem', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)' }}>
              Events &amp; Sprints
            </h1>
            <p className="section-lead mx-auto">
              Explore scheduled workshops, coding competitions, hackathons, and guest engineering sessions hosted by CodeLABS at JMIT Radaur.
            </p>

            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/verify" className="btn-outline btn-sm">
                Verify Event Certificate &rarr;
              </Link>
              <Link to="/news" className="btn-outline btn-sm">
                Official Announcements &rarr;
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '0.25rem', paddingBottom: '4rem' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          
          {/* State 1: Loading Skeleton Screen (Single Warm White Card with Realistic Lines) */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span className="mono text-muted" style={{ fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                  FETCHING SCHEDULE...
                </span>
              </div>
              <article className="event-card-modern" style={{ pointerEvents: 'none' }}>
                {/* Skeleton Date Badge */}
                <div className="event-date-badge" style={{ background: '#eef3fa', border: '1px solid rgba(15, 20, 30, 0.08)' }}>
                  <div className="skeleton-box-light" style={{ width: '32px', height: '11px', margin: '0 auto 6px', borderRadius: '3px' }} />
                  <div className="skeleton-box-light" style={{ width: '38px', height: '26px', margin: '0 auto 6px', borderRadius: '4px' }} />
                  <div className="skeleton-box-light" style={{ width: '28px', height: '9px', margin: '0 auto', borderRadius: '3px' }} />
                </div>

                {/* Skeleton Content */}
                <div className="event-content-main">
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <div className="skeleton-box-light" style={{ width: '85px', height: '20px', borderRadius: 'var(--radius-pill)' }} />
                    <div className="skeleton-box-light" style={{ width: '95px', height: '20px', borderRadius: 'var(--radius-pill)' }} />
                  </div>

                  <div className="skeleton-box-light" style={{ width: '60%', height: '24px', marginBottom: '0.85rem', borderRadius: '4px' }} />
                  <div className="skeleton-box-light" style={{ width: '100%', height: '14px', marginBottom: '0.45rem', borderRadius: '3px' }} />
                  <div className="skeleton-box-light" style={{ width: '82%', height: '14px', marginBottom: '1.25rem', borderRadius: '3px' }} />

                  {/* Metadata Chips Skeleton */}
                  <div className="event-meta-chips" style={{ background: '#eef3fa' }}>
                    <div className="skeleton-box-light" style={{ width: '130px', height: '16px', borderRadius: '3px' }} />
                    <div className="skeleton-box-light" style={{ width: '160px', height: '16px', borderRadius: '3px' }} />
                    <div className="skeleton-box-light" style={{ width: '90px', height: '16px', borderRadius: '3px' }} />
                  </div>

                  {/* Action Buttons Skeleton */}
                  <div className="event-action-bar">
                    <div className="skeleton-box-light" style={{ width: '135px', height: '32px', borderRadius: 'var(--radius-pill)' }} />
                    <div className="skeleton-box-light" style={{ width: '125px', height: '32px', borderRadius: 'var(--radius-pill)' }} />
                  </div>
                </div>
              </article>
            </div>
          ) : events.length > 0 ? (
            /* State 2: Active Scheduled Events List (Rendered with Claude Warm White Theme) */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {events.map((evt) => {
                const dateInfo = parseEventDate(evt.date);
                const regLink = sanitizeUrl(evt.registrationLink || evt.registrationUrl || '', { allowRelative: true });
                const safePortalUrl = sanitizeUrl(evt.portalUrl || '', { allowRelative: true });

                return (
                  <article key={evt._id} className="event-card-modern">
                    {/* Visual Date Badge / Calendar Chip */}
                    <div className="event-date-badge" style={dateInfo.isComingSoon ? { background: '#eef3fa', border: '1px solid rgba(15, 20, 30, 0.09)' } : {}}>
                      {dateInfo.isComingSoon ? (
                        <>
                          <span className="event-date-month" style={{ color: '#bc363e', fontWeight: 700, letterSpacing: '0.08em' }}>SOON</span>
                          <span className="event-date-day" style={{ fontSize: '1.2rem', color: '#0f141e', fontWeight: 600 }}>TBA</span>
                          <span className="event-date-weekday" style={{ fontSize: '0.62rem', color: '#526075' }}>PENDING</span>
                        </>
                      ) : (
                        <>
                          <span className="event-date-month">{dateInfo.month}</span>
                          <span className="event-date-day">{dateInfo.day}</span>
                          <span className="event-date-weekday">{dateInfo.weekday}</span>
                        </>
                      )}
                    </div>

                    {/* Main Event Information */}
                    <div className="event-content-main">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                        <span className="dark-pill" style={{ fontSize: '0.68rem', padding: '0.15rem 0.55rem', background: '#e8eef7', color: '#0f141e', border: '1px solid rgba(15, 20, 30, 0.08)' }}>
                          {evt.category || 'WORKSHOP'}
                        </span>
                        <span
                          className="mono"
                          style={{
                            fontSize: '0.72rem',
                            color:
                              evt.status === 'ONGOING'
                                ? '#d6454e'
                                : evt.status === 'UPCOMING' || evt.status === 'REGISTRATION OPEN'
                                  ? '#16a34a'
                                  : evt.status === 'POSTPONED'
                                    ? '#d97706'
                                    : '#526075',
                            fontWeight: 600
                          }}
                        >
                          ● {evt.status || 'UPCOMING'}
                        </span>
                      </div>

                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.35rem, 2.8vw, 1.75rem)', fontWeight: 400, color: '#0f141e', margin: '0.2rem 0 0.5rem', lineHeight: 1.25 }}>
                        {evt.title}
                      </h2>

                      <p style={{ color: '#465468', fontSize: '0.88rem', lineHeight: 1.55, marginBottom: '1rem' }}>
                        {evt.description}
                      </p>

                      {/* Event Metadata Chips (Clean SVG Icons, Zero Emojis) */}
                      <div className="event-meta-chips">
                        <div className="event-meta-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          <span>
                            {evt.time && String(evt.time).trim()
                              ? evt.time
                              : (dateInfo.isComingSoon ? 'Time TBA' : '2:00 PM - 4:00 PM')}
                          </span>
                        </div>

                        <div className="event-meta-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                          </svg>
                          <span>{evt.venue || evt.location || 'Venue TBA'}</span>
                        </div>

                        {evt.mode && (
                          <div className="event-meta-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                              <line x1="8" y1="21" x2="16" y2="21"></line>
                              <line x1="12" y1="17" x2="12" y2="21"></line>
                            </svg>
                            <span>{evt.mode}</span>
                          </div>
                        )}

                        {evt.speaker && (
                          <div className="event-meta-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                              <circle cx="12" cy="7" r="4"></circle>
                            </svg>
                            <span>{evt.speaker}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Bar with Portal, Registration & Calendar Synchronization */}
                      <div className="event-action-bar">
                        {/* Event Portal / Website Link */}
                        {safePortalUrl && (
                          <a
                            href={safePortalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-outline btn-sm"
                            style={{
                              padding: '0.48rem 0.95rem',
                              fontSize: '0.82rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                              borderRadius: 'var(--radius-pill)',
                              background: '#ffffff',
                              color: '#0f141e',
                              borderColor: 'rgba(15, 20, 30, 0.2)',
                              fontWeight: 600,
                              textDecoration: 'none'
                            }}
                            title="Open official event portal website"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10"></circle>
                              <line x1="2" y1="12" x2="22" y2="12"></line>
                              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                            </svg>
                            <span>Event Portal &rarr;</span>
                          </a>
                        )}

                        {/* Registration Form Link */}
                        {regLink && (
                          <a
                            href={regLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="quiz-btn-dark"
                            style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}
                          >
                            Register for Event &rarr;
                          </a>
                        )}

                        {/* Direct Google Calendar & Apple iCal (Only when date is finalized) */}
                        {!dateInfo.isComingSoon ? (
                          <>
                            <a
                              href={createGoogleCalendarUrl(evt)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="event-cal-btn"
                              title="Add this event to your Google Calendar"
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                                <line x1="12" y1="14" x2="12" y2="18"></line>
                                <line x1="10" y1="16" x2="14" y2="16"></line>
                              </svg>
                              <span>+ Google Calendar</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => downloadIcsFile(evt)}
                              className="event-cal-btn"
                              title="Download Apple / iCal .ics calendar file"
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="7 10 12 15 17 10"></polyline>
                                <line x1="12" y1="15" x2="12" y2="3"></line>
                              </svg>
                              <span>+ Apple / iCal</span>
                            </button>
                          </>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: '#526075', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0' }}>
                            <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#bc363e' }}></span>
                            Schedule finalizing soon
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* State 3: Authentic In-Planning Notice Card (When no events exist) */
            <div className="coming-soon-block spotlight-surface">
              <span className="coming-soon-badge">STATUS: UNDER COMMITTEE FORMULATION</span>
              <h2 className="coming-soon-title">Events Calendar Under Planning</h2>
              <p className="coming-soon-desc">
                To ensure the highest quality of engineering workshops, hackathons, and guest speaker sessions, the committee is currently finalizing dates and curriculum alignment with college authorities. No single proposal has been disclosed yet.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', textAlign: 'left', marginTop: '2.5rem' }}>
                <div className="pipeline-card">
                  <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>TIMELINE</span>
                  <h3 className="pipeline-name" style={{ marginTop: '0.35rem' }}>Schedule Announcement</h3>
                  <p className="pipeline-info">
                    The official schedule with finalized dates, venues, and registration links will be released following the completion of candidate intakes.
                  </p>
                </div>

                <div className="pipeline-card">
                  <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>NOTIFICATION CHANNELS</span>
                  <h3 className="pipeline-name" style={{ marginTop: '0.35rem' }}>Official Updates</h3>
                  <p className="pipeline-info">
                    All upcoming event notices will be published directly in the CodeLABS Newsroom and shared via official college broadcast channels.
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '2.75rem', display: 'flex', justifyContent: 'center' }}>
                <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn-white btn-lg external-apply-btn">
                  Apply for Intake &rarr;
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
