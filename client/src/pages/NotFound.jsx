import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';
import { setPageSEO } from '../utils/seo';

export default function NotFound() {
  const applyUrl = getApplyUrl();

  useEffect(() => {
    setPageSEO({
      title: '404 - Page Not Found',
      description: 'The requested page could not be found on CodeLABS.',
      path: '/404'
    });
  }, []);

  return (
    <main className="section" style={{ minHeight: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="container" style={{ maxWidth: '720px', textAlign: 'center' }}>
        
        {/* Top Status Pill */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="dark-pill" style={{ borderColor: 'rgba(214, 69, 78, 0.4)', color: 'var(--accent-red-bright)' }}>
            <span className="pill-dot"></span>
            <span>ERROR 404 &bull; ROUTE NOT FOUND</span>
          </span>
        </div>

        {/* Editorial Heading */}
        <h1 className="font-serif" style={{ fontSize: 'clamp(2.4rem, 6vw, 4rem)', color: 'var(--text-primary)', lineHeight: 1.15, marginBottom: '1.25rem' }}>
          This page does <span className="serif-italic" style={{ color: 'var(--accent-red-bright)' }}>not exist</span>
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: '540px', margin: '0 auto 2.5rem' }}>
          The path you visited is not registered on the CodeLABS technical computing network. It may have been moved, renamed, or is currently under construction.
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3.5rem' }}>
          <Link to="/" className="btn-white btn-lg">
            &larr; Return to Home
          </Link>
          <Link to="/domains" className="btn-outline btn-lg">
            Explore 3 Tracks
          </Link>
          <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn-outline btn-lg external-apply-btn">
            Candidate Intake &rarr;
          </a>
        </div>

        {/* Directory Navigation Grid */}
        <div style={{ background: 'var(--bg-surface)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card)', padding: '2rem', textAlign: 'left' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Official CodeLABS Directory
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <Link to="/" style={{ color: 'var(--text-primary)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(186, 230, 253, 0.03)', border: '1px solid rgba(186, 230, 253, 0.09)', display: 'block' }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Overview</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Mission, syllabus &amp; stack</div>
            </Link>

            <Link to="/domains" style={{ color: 'var(--text-primary)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(186, 230, 253, 0.03)', border: '1px solid rgba(186, 230, 253, 0.09)', display: 'block' }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>3 Tracks</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>AI/ML, Fullstack &amp; DSA</div>
            </Link>

            <Link to="/members" style={{ color: 'var(--text-primary)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(186, 230, 253, 0.03)', border: '1px solid rgba(186, 230, 253, 0.09)', display: 'block' }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Members &amp; Leads</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Faculty &amp; core team</div>
            </Link>

            <Link to="/events" style={{ color: 'var(--text-primary)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(186, 230, 253, 0.03)', border: '1px solid rgba(186, 230, 253, 0.09)', display: 'block' }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Events &amp; Sprints</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Hackathons &amp; workshops</div>
            </Link>

            <Link to="/news" style={{ color: 'var(--text-primary)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(186, 230, 253, 0.03)', border: '1px solid rgba(186, 230, 253, 0.09)', display: 'block' }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Official Newsroom</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Dispatches &amp; notices</div>
            </Link>

            <Link to="/verify" style={{ color: 'var(--text-primary)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(186, 230, 253, 0.03)', border: '1px solid rgba(186, 230, 253, 0.09)', display: 'block' }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Verify Certificate</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Credential authenticator</div>
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}
