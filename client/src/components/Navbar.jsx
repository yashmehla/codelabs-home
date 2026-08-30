import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const APPLY_URL = "https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu automatically on page navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const toggleMenu = () => {
    setMobileOpen(prev => !prev);
  };

  const closeMenu = () => {
    setMobileOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container nav-inner">
        <NavLink to="/" className="brand-link" onClick={closeMenu}>
          <img src="/assets/logo.png" alt="CodeLABS Logo" className="brand-logo-img" />
          <div>
            <div className="brand-name">CodeLABS</div>
            <div className="brand-sub">TECHNICAL &amp; COMPUTING CLUB • JMIT</div>
          </div>
        </NavLink>

        {/* Minimalist Hamburger Button */}
        <button 
          className={`mobile-toggle ${mobileOpen ? 'active' : ''}`}
          onClick={toggleMenu}
          aria-label="Toggle Navigation Menu"
          type="button"
        >
          <div className="hamburger-icon">
            <div className="hamburger-line"></div>
            <div className="hamburger-line"></div>
            <div className="hamburger-line"></div>
          </div>
        </button>

        {/* Desktop Nav Links */}
        <ul className="nav-links-wrap">
          <li><NavLink to="/" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>Home</NavLink></li>
          <li><NavLink to="/domains" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>Domains</NavLink></li>
          <li><NavLink to="/members" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>Members</NavLink></li>
          <li><NavLink to="/events" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>Events</NavLink></li>
          <li><NavLink to="/news" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>News</NavLink></li>
          <li>
            <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal btn-sm external-apply-btn">
              Apply Now
            </a>
          </li>
        </ul>

        {/* Slide-Down Mobile Menu */}
        <div className={`mobile-dropdown-menu ${mobileOpen ? 'active' : ''}`}>
          <NavLink to="/" className={({ isActive }) => `mobile-menu-item ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <span>Home Overview</span>
            <span>&rarr;</span>
          </NavLink>
          <NavLink to="/domains" className={({ isActive }) => `mobile-menu-item ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <span>3 Core Domains</span>
            <span>&rarr;</span>
          </NavLink>
          <NavLink to="/members" className={({ isActive }) => `mobile-menu-item ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <span>Leadership &amp; Members</span>
            <span>&rarr;</span>
          </NavLink>
          <NavLink to="/events" className={({ isActive }) => `mobile-menu-item ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <span>Events &amp; Schedule</span>
            <span>&rarr;</span>
          </NavLink>
          <NavLink to="/news" className={({ isActive }) => `mobile-menu-item ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <span>Club News &amp; Updates</span>
            <span>&rarr;</span>
          </NavLink>
          <a 
            href={APPLY_URL} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn-brutal mobile-menu-cta external-apply-btn"
            onClick={closeMenu}
          >
            Apply Now &rarr;
          </a>
        </div>
      </div>
    </nav>
  );
}
