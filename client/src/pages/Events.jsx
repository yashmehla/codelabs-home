import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';
import { getEvents } from '../services/api';

export default function Events() {
  const [applyUrl, setApplyUrl] = useState('https://apply.codelabs.mxhl.in');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setApplyUrl(getApplyUrl());
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await getEvents(true);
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
      <header className="section" style={{ padding: '4.5rem 0 2rem', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <span className="section-eyebrow">EVENT ROADMAP • PLANNING IN PROGRESS</span>
            <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)' }}>
              Events &amp; Sprints
            </h1>
            <p className="section-lead mx-auto">
              The CodeLABS event calendar is currently under internal formulation and planning by the core committee. <strong>No proposals or schedules have been disclosed or confirmed yet.</strong>
            </p>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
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

      <section className="section" style={{ paddingTop: '1.5rem', paddingBottom: '4.5rem' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          {/* Dynamic Events List or Authentic In-Planning Notice */}
          {!loading && events.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="mono text-accent" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                  CONFIRMED &amp; SCHEDULED GATHERINGS
                </span>
                <Link to="/verify" className="mono text-muted" style={{ fontSize: '0.75rem', textDecoration: 'none' }}>
                  Have an event certificate? <span style={{ color: 'var(--accent-red-bright)', textDecoration: 'underline' }}>Verify here &rarr;</span>
                </Link>
              </div>

              {events.map((evt) => (
                <div
                  key={evt._id}
                  className="claude-card"
                  style={{
                    padding: '2rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span className="dark-pill" style={{ fontSize: '0.68rem' }}>
                          {evt.category || 'WORKSHOP'}
                        </span>
                        <span className="mono" style={{ fontSize: '0.75rem', color: evt.status === 'UPCOMING' ? '#4ade80' : 'var(--text-muted)' }}>
                          ● {evt.status || 'UPCOMING'}
                        </span>
                      </div>
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 500, color: '#faf9f5' }}>
                        {evt.title}
                      </h2>
                    </div>

                    <div className="mono" style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--accent-red-bright)', background: 'rgba(188, 54, 62, 0.08)', padding: '0.5rem 0.85rem', borderRadius: '8px', border: 'var(--border-subtle)' }}>
                      <div>{evt.date ? new Date(evt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date TBA'}</div>
                      {evt.time && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{evt.time}</div>}
                    </div>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                    {evt.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {evt.venue && (
                      <div>
                        <span className="mono" style={{ color: 'var(--text-secondary)' }}>Venue: </span>
                        {evt.venue}
                      </div>
                    )}
                    {evt.mode && (
                      <div>
                        <span className="mono" style={{ color: 'var(--text-secondary)' }}>Mode: </span>
                        {evt.mode}
                      </div>
                    )}
                    {evt.speaker && (
                      <div>
                        <span className="mono" style={{ color: 'var(--text-secondary)' }}>Speaker: </span>
                        {evt.speaker}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                    {evt.registrationLink && (
                      <a
                        href={evt.registrationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-white btn-sm"
                      >
                        Register for Event &rarr;
                      </a>
                    )}
                    <Link
                      to="/verify"
                      className="btn-outline btn-sm"
                    >
                      Verify Event Certificate &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Calm In-Planning Notice Card (Default State) */
            <div className="coming-soon-block">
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

              <div style={{ marginTop: '2.75rem', display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/verify" className="btn-outline btn-lg">
                  Verify Event Certificate &rarr;
                </Link>
                <Link to="/news" className="btn-outline btn-lg">
                  View Newsroom Dispatches &rarr;
                </Link>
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
