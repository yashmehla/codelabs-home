import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';

export default function Events() {
  const [applyUrl, setApplyUrl] = useState('https://apply.codelabs.mxhl.in');

  useEffect(() => {
    setApplyUrl(getApplyUrl());
  }, []);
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
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          {/* Calm In-Planning Notice Card */}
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
              <Link to="/news" className="btn-outline btn-lg">
                View Newsroom Dispatches &rarr;
              </Link>
              <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn-white btn-lg external-apply-btn">
                Apply for Intake &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
