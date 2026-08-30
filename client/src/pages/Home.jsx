import React from 'react';
import { Link } from 'react-router-dom';

const APPLY_URL = "https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform";
const GITHUB_ORG = "https://github.com/codelabs-club";

export default function Home() {
  return (
    <main>
      {/* Hero Section */}
      <header className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-tag-row">
              <span className="hero-tag red">OFFICIAL TECHNICAL CLUB</span>
              <span className="hero-tag yellow">JMIT RADAUR</span>
              <span className="hero-tag">EST. AUGUST 2026</span>
            </div>

            <h1 className="hero-title">
              STUDENT-DRIVEN <br />
              <span className="text-accent">COMPUTING &amp; ENGINEERING</span> <br />
              CLUB
            </h1>

            <p className="hero-lead">
              CodeLABS is JMIT Radaur's premier technical society. Built by engineers, for engineers. 
              Bridging academic rigor with high-impact software engineering across <strong>AI/ML</strong>, 
              <strong> Enterprise Development</strong>, and <strong>Algorithmic Problem Solving</strong>.
            </p>

            <div className="hero-cta-group">
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal btn-lg">
                Join Fall 2026 Cohort &rarr;
              </a>
              <Link to="/domains" className="btn-brutal btn-dark btn-lg">
                Explore 3 Domains &rarr;
              </Link>
            </div>

            <div className="hero-stats-grid">
              <div className="stat-card">
                <div className="stat-value">3</div>
                <div className="stat-label">Core Tracks</div>
                <div className="stat-sub">AI • Dev • DSA/CP</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">100%</div>
                <div className="stat-label">Code-First</div>
                <div className="stat-sub">Weekly Sprints &amp; Reviews</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">AUG 26</div>
                <div className="stat-label">Founded</div>
                <div className="stat-sub">JMIT Radaur, Haryana</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mission & Philosophy Section */}
      <section className="section bg-dim">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">OUR CODE &amp; PHILOSOPHY</div>
            <h2 className="section-title">Built on Engineering Rigor</h2>
            <p className="section-lead">
              We do not believe in passive listening. CodeLABS is an intensive builder ecosystem where engineers 
              push production-grade code, solve competitive algorithmic challenges, and deploy neural models.
            </p>
          </div>

          <div className="domains-grid">
            <div className="domain-card">
              <div className="domain-num">01</div>
              <h3 className="domain-title">Direct Peer Mentorship</h3>
              <p className="domain-desc">
                Learn directly from senior engineers, domain heads, and faculty mentors with verified track records in competitive programming and fullstack deployments.
              </p>
            </div>

            <div className="domain-card">
              <div className="domain-num">02</div>
              <h3 className="domain-title">Production Architectures</h3>
              <p className="domain-desc">
                Every project is structured to industry standards: Git workflows, CI/CD pipelines, Docker containers, modular REST APIs, and benchmarked algorithms.
              </p>
            </div>

            <div className="domain-card">
              <div className="domain-num">03</div>
              <h3 className="domain-title">Open Source &amp; Hackathons</h3>
              <p className="domain-desc">
                Represent JMIT at premier national hackathons, contribute to high-visibility open source software, and publish technical papers and dispatches.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="section">
        <div className="container">
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '3.5rem 2rem', textAlign: 'center', boxShadow: 'var(--shadow-black-lg)' }}>
            <div className="mono text-accent" style={{ fontSize: '0.85rem', fontWeight: 900, marginBottom: '0.5rem' }}>
              FALL 2026 REGISTRATIONS
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#fff', marginBottom: '1rem' }}>
              Ready to Push Code Beyond the Classroom?
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
              Join JMIT Radaur's most active student developer community. Applications open for 1st, 2nd, and 3rd year engineering students.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal btn-lg">
                Submit Online Application &rarr;
              </a>
              <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" className="btn-brutal btn-dark btn-lg">
                Explore GitHub Org &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
