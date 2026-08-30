import React from 'react';
import { Link } from 'react-router-dom';

const APPLY_URL = "https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform";

export default function Home() {
  return (
    <main>
      {/* 1. Hero Section */}
      <header className="hero">
        <div className="container hero-layout">
          <div>
            <div className="hero-tag-row">
              <span className="hero-tag red">FOUNDED AUGUST 2026</span>
              <span className="hero-tag">JMIT RADAUR</span>
              <span className="hero-tag">3 CORE DOMAINS</span>
            </div>

            <h1 className="hero-heading">
              STUDENT-DRIVEN COMPUTING &amp; <span className="highlight-box">ENGINEERING</span> CLUB.
            </h1>

            <p className="hero-desc">
              <strong>CodeLABS</strong> is the official technical and computing club of <strong>Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT)</strong>. Founded in August 2026, we empower students across three specialized domains: <strong>AI and Machine Learning</strong>, <strong>Development in MERN and Java</strong>, and <strong>Technical DSA in C++ and Java</strong>.
            </p>

            <div className="hero-cta-group">
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal external-apply-btn">
                Apply Now &rarr;
              </a>
              <Link to="/domains" className="btn-brutal btn-dark">
                Explore 3 Domains &rarr;
              </Link>
            </div>

            <div className="hero-stats-strip">
              <div className="stat-cell">
                <div className="stat-lbl">Focus Tracks</div>
                <div className="stat-val yellow">3 DOMAINS</div>
              </div>
              <div className="stat-cell">
                <div className="stat-lbl">Founded</div>
                <div className="stat-val red">AUG 2026</div>
              </div>
              <div className="stat-cell">
                <div className="stat-lbl">Campus</div>
                <div className="stat-val">JMIT RADAUR</div>
              </div>
              <div className="stat-cell">
                <div className="stat-lbl">Intakes</div>
                <div className="stat-val yellow">SEPT 2026</div>
              </div>
            </div>
          </div>

          {/* Hero Right: 3-Domain Quick Matrix Stack */}
          <div className="hero-matrix-box">
            <div className="matrix-header">
              <div className="matrix-title">CORE DOMAIN MATRIX</div>
              <Link to="/domains" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-red-bright)', fontWeight: 800, textDecoration: 'none' }}>
                VIEW CURRICULA &rarr;
              </Link>
            </div>

            {/* Track 01 */}
            <Link to="/domains#domain-ai" className="matrix-card">
              <div className="matrix-card-top">
                <span>TRACK 01 • INTELLIGENCE &amp; DATA</span>
                <span>&rarr;</span>
              </div>
              <div className="matrix-card-name">AI &amp; Machine Learning</div>
              <div className="matrix-card-desc">Machine learning, neural networks, computer vision, and NLP using Python and PyTorch.</div>
              <div className="matrix-pills">
                <span className="matrix-pill">Python</span>
                <span className="matrix-pill">PyTorch</span>
                <span className="matrix-pill">TensorFlow</span>
                <span className="matrix-pill">OpenCV</span>
              </div>
            </Link>

            {/* Track 02 */}
            <Link to="/domains#domain-dev" className="matrix-card">
              <div className="matrix-card-top">
                <span>TRACK 02 • FULLSTACK &amp; ENTERPRISE</span>
                <span>&rarr;</span>
              </div>
              <div className="matrix-card-name">Development (MERN &amp; Java)</div>
              <div className="matrix-card-desc">Frontend, Backend, and Fullstack apps in React, Node.js, and Java Spring Boot.</div>
              <div className="matrix-pills">
                <span className="matrix-pill">React</span>
                <span className="matrix-pill">Node.js</span>
                <span className="matrix-pill">Java</span>
                <span className="matrix-pill">Spring Boot</span>
                <span className="matrix-pill">MongoDB</span>
              </div>
            </Link>

            {/* Track 03 */}
            <Link to="/domains#domain-dsa" className="matrix-card">
              <div className="matrix-card-top">
                <span>TRACK 03 • ALGORITHMS &amp; CP</span>
                <span>&rarr;</span>
              </div>
              <div className="matrix-card-name">Technical (DSA in C++ &amp; Java)</div>
              <div className="matrix-card-desc">Data Structures, Algorithms, Dynamic Programming, and Competitive Programming.</div>
              <div className="matrix-pills">
                <span className="matrix-pill">C++ STL</span>
                <span className="matrix-pill">Java Collections</span>
                <span className="matrix-pill">LeetCode</span>
                <span className="matrix-pill">Codeforces</span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* 2. The CodeLABS Directives */}
      <section className="section alt-bg">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">WHAT WE DO</div>
            <h2 className="section-title">The CodeLABS Directives</h2>
            <p className="section-lead">
              A focused, peer-driven engineering club at JMIT Radaur committed to technical excellence and career readiness.
            </p>
          </div>

          <div className="directives-grid">
            <div className="directive-card">
              <div className="directive-num">01.</div>
              <h3 className="directive-title">Hands-On Workshops</h3>
              <p className="directive-desc">
                Practical, build-along sessions in MERN, Java Spring Boot, PyTorch, and DSA taught by senior domain leads.
              </p>
            </div>

            <div className="directive-card">
              <div className="directive-num">02.</div>
              <h3 className="directive-title">Weekly Coding Sprints</h3>
              <p className="directive-desc">
                Regular problem-solving contests on LeetCode and Codeforces in C++ and Java to sharpen speed and logic.
              </p>
            </div>

            <div className="directive-card">
              <div className="directive-num">03.</div>
              <h3 className="directive-title">Hackathon Teams</h3>
              <p className="directive-desc">
                Forming multidisciplinary squads to build production-grade projects and compete in state and national hackathons.
              </p>
            </div>

            <div className="directive-card">
              <div className="directive-num">04.</div>
              <h3 className="directive-title">Peer Mentorship</h3>
              <p className="directive-desc">
                Direct 1-on-1 guidance for junior students to accelerate learning in web development, AI, and algorithms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Deep-Dive Section */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">DOMAIN DEEP-DIVE</div>
            <h2 className="section-title">Explore Our 3 Learning Tracks</h2>
            <p className="section-lead">
              Every track is built with a structured roadmap from fundamental concepts to production projects.
            </p>
          </div>

          <div className="domains-overview-grid">
            {/* Domain 1 */}
            <div className="domain-box">
              <div className="domain-box-head">
                <span className="domain-idx">01</span>
                <div>
                  <h3 className="domain-box-title">AI &amp; Machine Learning</h3>
                  <div className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 800 }}>TRACK: INTELLIGENCE &amp; DATA</div>
                </div>
              </div>
              <p className="domain-box-desc">
                Dive into machine learning algorithms, deep learning with PyTorch, computer vision using OpenCV, and transformer NLP models. Build intelligent systems and explore real-world datasets.
              </p>
              <div className="matrix-pills" style={{ marginBottom: '1.25rem' }}>
                <span className="matrix-pill">Python</span>
                <span className="matrix-pill">PyTorch</span>
                <span className="matrix-pill">TensorFlow</span>
                <span className="matrix-pill">OpenCV</span>
                <span className="matrix-pill">Scikit-Learn</span>
              </div>
              <Link to="/domains#domain-ai" className="btn-brutal btn-dark btn-sm">
                View AI Curriculum &rarr;
              </Link>
            </div>

            {/* Domain 2 */}
            <div className="domain-box">
              <div className="domain-box-head">
                <span className="domain-idx">02</span>
                <div>
                  <h3 className="domain-box-title">Development (MERN &amp; Java)</h3>
                  <div className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 800 }}>TRACK: FULLSTACK &amp; ENTERPRISE</div>
                </div>
              </div>
              <p className="domain-box-desc">
                Master both modern JavaScript fullstack development (MongoDB, Express, React, Node.js) and enterprise Java (Core Java, Spring Boot 3, REST APIs, Microservices, PostgreSQL).
              </p>
              <div className="matrix-pills" style={{ marginBottom: '1.25rem' }}>
                <span className="matrix-pill">React</span>
                <span className="matrix-pill">Node.js</span>
                <span className="matrix-pill">Java</span>
                <span className="matrix-pill">Spring Boot</span>
                <span className="matrix-pill">PostgreSQL</span>
              </div>
              <Link to="/domains#domain-dev" className="btn-brutal btn-dark btn-sm">
                View Dev Curriculum &rarr;
              </Link>
            </div>

            {/* Domain 3 */}
            <div className="domain-box">
              <div className="domain-box-head">
                <span className="domain-idx">03</span>
                <div>
                  <h3 className="domain-box-title">Technical (DSA in C++ &amp; Java)</h3>
                  <div className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 800 }}>TRACK: ALGORITHMS &amp; CP</div>
                </div>
              </div>
              <p className="domain-box-desc">
                Build rock-solid foundations in Data Structures and Algorithms in C++ and Java. Master Dynamic Programming, Graph Theory, and Competitive Programming sprints on LeetCode and Codeforces.
              </p>
              <div className="matrix-pills" style={{ marginBottom: '1.25rem' }}>
                <span className="matrix-pill">C++20</span>
                <span className="matrix-pill">Java</span>
                <span className="matrix-pill">LeetCode</span>
                <span className="matrix-pill">Codeforces</span>
                <span className="matrix-pill">Graph Theory</span>
              </div>
              <Link to="/domains#domain-dsa" className="btn-brutal btn-dark btn-sm">
                View DSA Curriculum &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Intake Banner */}
      <section className="section alt-bg">
        <div className="container">
          <div className="intake-banner">
            <div className="intake-banner-content">
              <div className="intake-badge">COHORT RECRUITMENT • FALL 2026</div>
              <h2 className="intake-title">Ready to push code and build together?</h2>
              <p className="intake-desc">
                Applications for the inaugural Fall 2026 cohort are opening this September. Open to all students at <strong>Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT)</strong>.
              </p>
              <div className="intake-actions">
                <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal external-apply-btn">
                  Fill Application Form &rarr;
                </a>
                <Link to="/members" className="btn-brutal btn-dark">
                  Meet the Leadership &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
