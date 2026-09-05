import React from 'react';
import { NavLink } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';

const GITHUB_ORG = "https://github.com/codelabs-club";

export default function Footer() {
  const applyUrl = getApplyUrl();
  return (
    <footer className="footer" aria-label="Site Footer">
      <div className="container">
        <div className="footer-main-grid">
          <div>
            <div className="brand-link" style={{ marginBottom: '1.25rem' }}>
              <img 
                src="/assets/logo.png" 
                alt="CodeLABS Logo" 
                className="brand-logo-img" 
                style={{ height: '32px' }}
              />
              <span className="brand-wordmark">
                <span className="brand-code">Code</span>
                <span className="brand-labs">LABS</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.65, maxWidth: '360px', marginBottom: '0.65rem' }}>
              Official Technical &amp; Computing Club of <strong>Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT)</strong>, Radaur, Haryana.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              Contact us at <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red-bright)', textDecoration: 'none' }}>codelabs@jmit.ac.in</a>
            </p>
          </div>

          <div>
            <div className="footer-head">Navigation</div>
            <ul className="footer-nav-list">
              <li><NavLink to="/">Overview</NavLink></li>
              <li><NavLink to="/domains">Domains</NavLink></li>
              <li><NavLink to="/members">Members &amp; Leads</NavLink></li>
              <li><NavLink to="/events">Events Pipeline</NavLink></li>
              <li><NavLink to="/news">Official Newsroom</NavLink></li>
              <li><a href={applyUrl} target="_blank" rel="noopener noreferrer">Candidate Intake &rarr;</a></li>
            </ul>
          </div>

          <div>
            <div className="footer-head">3 Domain Tracks</div>
            <ul className="footer-nav-list">
              <li><NavLink to="/domains#domain-ai">AI &amp; Machine Learning</NavLink></li>
              <li><NavLink to="/domains#domain-dev">Development (MERN &amp; Java)</NavLink></li>
              <li><NavLink to="/domains#domain-dsa">Technical (DSA in C++ &amp; Java)</NavLink></li>
            </ul>
          </div>

          <div>
            <div className="footer-head">Community &amp; Campus</div>
            <ul className="footer-nav-list">
              <li><a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer">GitHub Organization &rarr;</a></li>
              <li><a href="https://www.linkedin.com/company/thecodelabsorg/" target="_blank" rel="noopener noreferrer">LinkedIn Page &rarr;</a></li>
              <li><a href="https://jmit.ac.in" target="_blank" rel="noopener noreferrer">JMIT Official Website &rarr;</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom-line">
          <div>&copy; 2026 CodeLABS JMIT Radaur. All rights reserved.</div>
          <div>Student Computing &amp; Engineering Community • JMIT Radaur</div>
        </div>
      </div>
    </footer>
  );
}
