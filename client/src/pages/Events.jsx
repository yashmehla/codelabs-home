import React from 'react';

export default function Events() {
  return (
    <main className="section" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="section-head">
          <div className="section-eyebrow">SCHEDULE &amp; WORKSHOPS</div>
          <h1 className="section-title">Events &amp; Sprints</h1>
          <p className="section-lead">
            Official technical workshops, coding bootcamps, and hackathons hosted by CodeLABS at JMIT Radaur.
          </p>
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '4rem 2rem', textAlign: 'center', boxShadow: 'var(--shadow-black-lg)' }}>
          <div className="mono text-accent" style={{ fontSize: '0.9rem', fontWeight: 900, marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
            STATUS &bull; INTAKE CYCLE UNDERWAY
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, color: '#fff', marginBottom: '1rem' }}>
            Events Coming Soon
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', margin: '0 auto 2rem', lineHeight: 1.6, fontSize: '0.95rem' }}>
            We have not hosted public events yet as our inaugural Fall 2026 cohort intake is currently underway. Workshop dates and hackathon passes will be published following cohort induction.
          </p>
          <a href="https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform" target="_blank" rel="noopener noreferrer" className="btn-brutal btn-lg">
            Apply to Join Cohort &rarr;
          </a>
        </div>
      </div>
    </main>
  );
}
