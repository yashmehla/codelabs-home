import React from 'react';

const APPLY_URL = "https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform";

export default function Events() {
  return (
    <main className="section" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="section-head" style={{ marginBottom: '1.75rem' }}>
          <div className="section-eyebrow">SCHEDULE &amp; CALENDAR</div>
          <h1 className="section-title">Events &amp; Hackathons</h1>
          <p className="section-lead">
            Official events, hackathons, and technical bootcamps organized by CodeLABS at JMIT Radaur.
          </p>
        </div>

        {/* Events Stack (Coming Soon State) */}
        <div className="events-stack">
          <div className="coming-soon-block">
            <div className="coming-soon-badge">LAUNCH STATUS • COMING SOON</div>
            <h2 className="coming-soon-title">EVENT CALENDAR IN DEVELOPMENT</h2>
            <p className="coming-soon-desc">
              CodeLABS was founded in <strong>August 2026</strong> at JMIT Radaur. We are currently preparing for our inaugural <strong>Fall 2026 Member Intakes</strong> opening this September. Official schedules, hackathon passes, and technical workshop access will be announced immediately following cohort induction.
            </p>
            
            <div className="pipeline-grid">
              <div className="pipeline-card">
                <div className="pipeline-stage">IN PLANNING • Q3 2026</div>
                <div className="pipeline-name">Inaugural 24h HackSprint</div>
                <p className="pipeline-info">Internal team hackathon for inducted members across AI, Development, and DSA tracks.</p>
              </div>
              <div className="pipeline-card">
                <div className="pipeline-stage">IN PLANNING • Q4 2026</div>
                <div className="pipeline-name">Enterprise Java &amp; MERN Sprints</div>
                <p className="pipeline-info">Production architecture, Spring Boot microservices, and React application builds.</p>
              </div>
              <div className="pipeline-card">
                <div className="pipeline-stage">IN PLANNING • Q4 2026</div>
                <div className="pipeline-name">Algorithmic Contest League</div>
                <p className="pipeline-info">Weekly competitive programming contests and LeetCode sprints in C++ and Java.</p>
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal external-apply-btn" style={{ padding: '0.85rem 2.2rem' }}>
                Apply for Fall 2026 Intake &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
