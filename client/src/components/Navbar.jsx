import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import AnnouncementTicker from './AnnouncementTicker';
import LabsLogoSvg from './LabsLogoSvg';
import { getApplyUrl } from '../utils/navigation';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [applyUrl, setApplyUrl] = useState('https://apply.codelabs.mxhl.in');
  const beamRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setApplyUrl(getApplyUrl());
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    document.body.style.overflow = '';
  }, [location.pathname]);

  useEffect(() => {
    let rafId = null;
    const updateScroll = () => {
      rafId = null;
      if (!beamRef.current) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      beamRef.current.style.setProperty('--scroll-progress', pct.toFixed(4));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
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
              width={28}
              height={28}
              decoding="async"
              className="brand-logo-img" 
            />
            <span className="brand-wordmark">
              <span className="brand-code">Code</span>
              <LabsLogoSvg />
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
            <NavLink to="/verify" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              Verify
            </NavLink>

            <div className="nav-cta-group">
              <button
                type="button"
                className="nav-search-trigger"
                onClick={() => window.dispatchEvent(new CustomEvent('codelabs:open-palette'))}
                aria-label="Open quick command search (Ctrl+K)"
                title="Search CodeLABS (Ctrl+K / ⌘K)"
              >
                <Search size={13} strokeWidth={2.2} />
                <span className="nav-search-label">Search</span>
                <kbd className="nav-search-kbd">⌘K</kbd>
              </button>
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

          {/* Mobile Actions: Quick Search + Hamburger Toggle */}
          <div className="mobile-nav-actions">
            <button
              type="button"
              className="mobile-search-icon-btn"
              onClick={() => window.dispatchEvent(new CustomEvent('codelabs:open-palette'))}
              aria-label="Open command search"
            >
              <Search size={16} strokeWidth={2.2} />
            </button>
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
        <div
          ref={beamRef}
          className="navbar-scroll-beam"
          style={{ '--scroll-progress': 0 }}
          aria-hidden="true"
        />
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
                <LabsLogoSvg />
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

            <NavLink
              to="/verify"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <div className="mobile-link-title">Verify Credentials</div>
              <div className="mobile-link-sub">Certificate &amp; workshop verification</div>
            </NavLink>
          </nav>

          <div className="mobile-menu-footer">
            <button
              type="button"
              className="nav-search-trigger mobile-search-trigger"
              onClick={() => {
                closeMenu();
                window.dispatchEvent(new CustomEvent('codelabs:open-palette'));
              }}
              style={{ width: '100%', justifyContent: 'space-between', padding: '0.6rem 0.9rem', marginBottom: '0.55rem' }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <Search size={14} />
                <span>Quick Search &amp; Jump</span>
              </span>
              <kbd className="nav-search-kbd">⌘K</kbd>
            </button>
            <a 
              href={applyUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-white" 
              style={{ width: '100%', justifyContent: 'center', padding: '0.7rem' }}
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
