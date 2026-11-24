import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import AnnouncementTicker from './AnnouncementTicker';
import { getApplyUrl } from '../utils/navigation';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [applyUrl, setApplyUrl] = useState('https://apply.codelabs.mxhl.in');
  const location = useLocation();

  useEffect(() => {
    setApplyUrl(getApplyUrl());
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    document.body.style.overflow = '';
  }, [location.pathname]);

  const toggleMenu = () => {
    setMobileOpen(prev => {
      const next = !prev;
      document.body.style.overflow = next ? 'hidden' : '';
      return next;
    });
  };

  const closeMenu = () => {
    setMobileOpen(false);
    document.body.style.overflow = '';
  };

  return (
    <>
      <header className="navbar-wrapper" role="banner">
        {/* Top Announcements Marquee Bar */}
        <AnnouncementTicker />

        <div className="navbar-main">
          <div className="container nav-inner">
          {/* Official CodeLABS Logo + "Code" (Claude Serif Red) & "LABS" (Bold Sans White) */}
          <NavLink to="/" className="brand-link" onClick={closeMenu} aria-label="CodeLABS Home">
            <img 
              src="/assets/logo.png" 
              alt="CodeLABS Logo" 
              className="brand-logo-img" 
            />
            <span className="brand-wordmark">
              <span className="brand-code">Code</span>
              <span className="brand-labs">LABS</span>
            </span>
          </NavLink>

          {/* Desktop Navigation */}
          <nav className="nav-links-wrap" aria-label="Main Navigation">
            <NavLink to="/" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              Overview
            </NavLink>
            <NavLink to="/members" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              Members &amp; Heads
            </NavLink>
            <NavLink to="/events" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              Events
            </NavLink>
            <NavLink to="/news" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              Newsroom
            </NavLink>

            <div className="nav-cta-group">
              <NavLink to="/domains" className="btn-outline btn-sm">
                Domains
              </NavLink>
              <a 
                href={applyUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn-white btn-sm external-apply-btn"
              >
                Apply for Intake
              </a>
            </div>
          </nav>

          {/* Mobile Hamburger Toggle */}
          <button 
            className={`mobile-toggle-btn ${mobileOpen ? 'is-open' : ''}`}
            onClick={toggleMenu}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            type="button"
          >
            <span className="toggle-bar"></span>
            <span className="toggle-bar"></span>
            <span className="toggle-bar"></span>
          </button>
        </div>
        </div>
      </header>

      {/* Mobile Fullscreen Navigation Overlay */}
      <div 
        className={`mobile-menu-overlay ${mobileOpen ? 'is-visible' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className="mobile-menu-content">
          <div className="mobile-menu-header">
            <div className="brand-link">
              <img 
                src="/assets/logo.png" 
                alt="CodeLABS Logo" 
                className="brand-logo-img" 
              />
              <span className="brand-wordmark">
                <span className="brand-code">Code</span>
                <span className="brand-labs">LABS</span>
              </span>
            </div>
            <button 
              type="button" 
              className="mobile-close-btn" 
              onClick={closeMenu}
              aria-label="Close menu"
            >
              &times;
            </button>
          </div>

          <nav className="mobile-nav-list">
            <NavLink 
              to="/" 
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <div className="mobile-link-title">Overview</div>
              <div className="mobile-link-sub">Club mission, directives &amp; roadmap</div>
            </NavLink>

            <NavLink 
              to="/domains" 
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <div className="mobile-link-title">Domains</div>
              <div className="mobile-link-sub">AI &amp; ML, Fullstack Systems, Technical DSA</div>
            </NavLink>

            <NavLink 
              to="/members" 
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <div className="mobile-link-title">Members &amp; Heads</div>
              <div className="mobile-link-sub">Faculty advisors, council &amp; domain heads</div>
            </NavLink>

            <NavLink 
              to="/events" 
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <div className="mobile-link-title">Events &amp; Sprints</div>
              <div className="mobile-link-sub">Calendar under committee planning</div>
            </NavLink>

            <NavLink 
              to="/news" 
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <div className="mobile-link-title">Newsroom &amp; Articles</div>
              <div className="mobile-link-sub">Official announcements &amp; technical dispatches</div>
            </NavLink>
          </nav>

          <div className="mobile-menu-footer">
            <a 
              href={applyUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-white" 
              style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}
              onClick={closeMenu}
            >
              Apply for Winter 2K27 Intake &rarr;
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
