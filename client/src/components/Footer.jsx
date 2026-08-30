import React from 'react';
import { NavLink } from 'react-router-dom';

const GITHUB_ORG = "https://github.com/codelabs-club";
const APPLY_URL = "https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <img src="/assets/logo.png" alt="CodeLABS Logo" style={{ height: '42px', width: 'auto', border: '1px solid var(--border-bold)', padding: '2px', background: '#000' }} />
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.25rem', color: '#fff' }}>CodeLABS</div>
                <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>FOUNDED AUGUST 2026</div>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6 }}>
              Official Technical & Computing Club of <strong>Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT)</strong>, Radaur, Haryana.
            </p>
          </div>

          <div>
            <div className="footer-head">Navigation</div>
            <ul className="footer-nav-list">
              <li><NavLink to="/">Home</NavLink></li>
              <li><NavLink to="/domains">Domains</NavLink></li>
              <li><NavLink to="/members">Leadership & Members</NavLink></li>
              <li><NavLink to="/events">Events & Passes</NavLink></li>
              <li><NavLink to="/news">Newsroom</NavLink></li>
              <li><a href={APPLY_URL} target="_blank" rel="noopener noreferrer">Apply Now</a></li>
            </ul>
          </div>

          <div>
            <div className="footer-head">3 Domains</div>
            <ul className="footer-nav-list">
              <li><NavLink to="/domains#domain-ai">AI & Machine Learning</NavLink></li>
              <li><NavLink to="/domains#domain-dev">Development (MERN & Java)</NavLink></li>
              <li><NavLink to="/domains#domain-dsa">Technical (DSA in C++ & Java)</NavLink></li>
            </ul>
          </div>

          <div>
            <div className="footer-head">Links & Campus</div>
            <ul className="footer-nav-list">
              <li><a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer">GitHub Org ({GITHUB_ORG})</a></li>
              <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              <li><a href="https://jmit.ac.in" target="_blank" rel="noopener noreferrer">JMIT Official Website</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom-line">
          <div>&copy; 2026 CodeLABS JMIT Radaur. All rights reserved. MERN Architecture.</div>
          <div>Student-Driven Computing & Engineering Community</div>
        </div>
      </div>
    </footer>
  );
}
