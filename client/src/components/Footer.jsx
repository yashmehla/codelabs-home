import React from 'react';
import { NavLink } from 'react-router-dom';
import LabsLogoSvg from './LabsLogoSvg';
import { getApplyUrl } from '../utils/navigation';

const GITHUB_ORG = "https://github.com/thecodelabsorg";

export default function Footer() {
  const applyUrl = getApplyUrl();
  return (
    <footer className="footer" aria-label="Site Footer">
      <div className="container">
        <div className="footer-main-grid">
          <div>
            <div className="brand-link" style={{ marginBottom: '1rem' }}>
              <img 
                src="/assets/logo.png" 
                alt="CodeLABS Logo" 
                width={28}
                height={28}
                loading="lazy"
                decoding="async"
                className="brand-logo-img" 
              />
              <span className="brand-wordmark">
                <span className="brand-code">Code</span>
                <LabsLogoSvg />
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.6, maxWidth: '340px', marginBottom: '0.5rem' }}>
              Official Technical &amp; Computing Club of <strong>Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT)</strong>, Radaur, Haryana.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              Contact us at <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red-bright)', textDecoration: 'none' }}>codelabs@jmit.ac.in</a>
            </p>
            <div className="footer-barcode-wrap" title="CodeLABS">
              <img
                src="/assets/logo-barcode.png"
                alt="CodeLABS Barcode Logo"
                width={1024}
                height={351}
                loading="lazy"
                decoding="async"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          </div>

          <div>
            <div className="footer-head">Navigation</div>
            <ul className="footer-nav-list">
              <li><NavLink to="/">Overview</NavLink></li>
              <li><NavLink to="/domains">Domains</NavLink></li>
              <li><NavLink to="/members">Members &amp; Leads</NavLink></li>
              <li><NavLink to="/events">Events Pipeline</NavLink></li>
              <li><NavLink to="/news">Official Newsroom</NavLink></li>
              <li><NavLink to="/verify">Verify Credentials</NavLink></li>
              <li><a href={applyUrl} target="_blank" rel="noopener noreferrer">Candidate Intake</a></li>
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
            <div className="footer-head">Community</div>
            <ul className="footer-nav-list">
              <li><a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer">GitHub Organization</a></li>
              <li><a href="https://www.linkedin.com/company/thecodelabsorg/" target="_blank" rel="noopener noreferrer">LinkedIn Page</a></li>
              <li><a href="https://jmit.ac.in/" target="_blank" rel="noopener noreferrer">JMIT Official Page</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom-line">
          <div>&copy; 2026 CodeLABS JMIT Radaur. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="mono footer-kbd-hint" style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
              Press <kbd style={{ padding: '2px 5px', background: 'rgba(186, 230, 253, 0.08)', borderRadius: '3px', border: '1px solid rgba(186, 230, 253, 0.16)' }}>Ctrl+K</kbd> / <kbd style={{ padding: '2px 5px', background: 'rgba(186, 230, 253, 0.08)', borderRadius: '3px', border: '1px solid rgba(186, 230, 253, 0.16)' }}>⌘K</kbd> for quick jump
            </span>
            <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
              <NavLink to="/legal" style={{ color: 'inherit', textDecoration: 'none' }}>Legal</NavLink>
              <span style={{ color: 'var(--text-dim)' }}>•</span>
              <NavLink to="/legal/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>Privacy</NavLink>
              <span style={{ color: 'var(--text-dim)' }}>•</span>
              <NavLink to="/legal/terms" style={{ color: 'inherit', textDecoration: 'none' }}>Terms</NavLink>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
