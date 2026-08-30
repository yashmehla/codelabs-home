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
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal external-apply-btn">Apply Now &rarr;</a>
              <Link to="/domains" className="btn-brutal btn-dark">Explore 3 Domains &rarr;</Link>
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

      {/* 2. The CodeLABS Directives (What We Do) */}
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

      {/* 3. Technical Stack & Ecosystem */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">ENGINEERING ECOSYSTEM</div>
            <h2 className="section-title">Technologies We Build With</h2>
            <p className="section-lead">
              Standardized industry toolchains, frameworks, and algorithmic libraries utilized across our 3 learning tracks.
            </p>
          </div>

          <div className="tech-stack-grid">
            {/* AI & Data Engineering */}
            <div className="tech-category-card">
              <div className="tech-category-top">
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>TRACK 01</span>
                <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>AI &amp; DATA</span>
              </div>
              <h3 className="tech-category-name">AI &amp; Data Engineering</h3>
              <p className="tech-category-desc">
                Modern machine learning models, computer vision pipelines, and transformer workflows.
              </p>
              <div className="matrix-pills">
                <span className="matrix-pill">Python</span>
                <span className="matrix-pill">PyTorch</span>
                <span className="matrix-pill">TensorFlow</span>
                <span className="matrix-pill">OpenCV</span>
                <span className="matrix-pill">Hugging Face</span>
                <span className="matrix-pill">Scikit-Learn</span>
                <span className="matrix-pill">Pandas / NumPy</span>
              </div>
            </div>

            {/* Fullstack & Enterprise Java */}
            <div className="tech-category-card">
              <div className="tech-category-top">
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-yellow)', fontWeight: 800 }}>TRACK 02</span>
                <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>FULLSTACK</span>
              </div>
              <h3 className="tech-category-name">Fullstack &amp; Java Software</h3>
              <p className="tech-category-desc">
                Production-grade web apps, REST APIs, and microservices in MERN and Spring Boot.
              </p>
              <div className="matrix-pills">
                <span className="matrix-pill">React</span>
                <span className="matrix-pill">Next.js</span>
                <span className="matrix-pill">Node.js</span>
                <span className="matrix-pill">Java</span>
                <span className="matrix-pill">Spring Boot 3</span>
                <span className="matrix-pill">MongoDB</span>
                <span className="matrix-pill">PostgreSQL</span>
              </div>
            </div>

            {/* Algorithms & Competitive Programming */}
            <div className="tech-category-card">
              <div className="tech-category-top">
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 800 }}>TRACK 03</span>
                <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>ALGORITHMS</span>
              </div>
              <h3 className="tech-category-name">Algorithms &amp; Problem Solving</h3>
              <p className="tech-category-desc">
                Rigorous algorithmic foundations, standard library mastery, and interview sprint platforms.
              </p>
              <div className="matrix-pills">
                <span className="matrix-pill">C++20 STL</span>
                <span className="matrix-pill">Java Collections</span>
                <span className="matrix-pill">Dynamic Programming</span>
                <span className="matrix-pill">Graph Theory</span>
                <span className="matrix-pill">LeetCode</span>
                <span className="matrix-pill">Codeforces</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Fall 2026 Timeline Roadmap */}
      <section className="section alt-bg">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">INTAKE ROADMAP</div>
            <h2 className="section-title">Fall 2026 Intake Timeline</h2>
            <p className="section-lead">
              Key dates for registration, screening, and kickoff for all students at JMIT Radaur.
            </p>
          </div>

          <div className="timeline-grid">
            <div className="timeline-step">
              <div className="timeline-date">SEPTEMBER 01, 2026</div>
              <h3 className="timeline-step-title">Applications Open</h3>
              <p className="timeline-step-desc">
                Candidate registration forms go live for 1st, 2nd, and 3rd year engineering students across all branches at JMIT.
              </p>
            </div>

            <div className="timeline-step">
              <div className="timeline-date">SEPTEMBER 10, 2026</div>
              <h3 className="timeline-step-title">Screening &amp; Interaction</h3>
              <p className="timeline-step-desc">
                Shortlisted candidates participate in domain-specific interactive discussions and problem-solving reviews.
              </p>
            </div>

            <div className="timeline-step">
              <div className="timeline-date">SEPTEMBER 15, 2026</div>
              <h3 className="timeline-step-title">Cohort Kickoff</h3>
              <p className="timeline-step-desc">
                Official induction, team allocation, and commencement of the Fall 2026 domain learning tracks and sprints.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Student FAQ & Intake Criteria */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">INTAKE FAQ &amp; CRITERIA</div>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-lead">
              Important criteria and expectations for joining CodeLABS as an engineering student at JMIT Radaur.
            </p>
          </div>

          <div className="faq-grid">
            <div className="faq-card">
              <div className="faq-question">
                <span className="faq-q-mark">Q.</span>
                <span>Who is eligible to apply for CodeLABS?</span>
              </div>
              <p className="faq-answer">
                Any 1st, 2nd, or 3rd year engineering student at JMIT Radaur across CSE, IT, AI&amp;DS, or related technical branches who is passionate about computing is eligible to apply.
              </p>
            </div>

            <div className="faq-card">
              <div className="faq-question">
                <span className="faq-q-mark">Q.</span>
                <span>Do I need prior coding experience to join?</span>
              </div>
              <p className="faq-answer">
                Yes. CodeLABS is an intensive, builder-focused engineering club where members build real projects and compete in hackathons. We look for candidates who already possess foundational-to-intermediate knowledge in their chosen domain and are ahead of the crowd.
              </p>
            </div>

            <div className="faq-card">
              <div className="faq-question">
                <span className="faq-q-mark">Q.</span>
                <span>Can I participate in multiple domains?</span>
              </div>
              <p className="faq-answer">
                You choose one primary focus domain (AI/ML, Development in MERN/Java, or DSA in C++/Java) for your weekly track, and collaborate across domains during hackathons and open projects.
              </p>
            </div>

            <div className="faq-card">
              <div className="faq-question">
                <span className="faq-q-mark">Q.</span>
                <span>How does the selection process work?</span>
              </div>
              <p className="faq-answer">
                Submit your profile and GitHub/LeetCode handle via the official application form in September. Shortlisted candidates are invited for an interactive domain review with club leads.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Unified CTA Banner */}
      <section className="section alt-bg" style={{ padding: '3.5rem 0' }}>
        <div className="container">
          <div className="cta-block">
            <h2 className="cta-title">READY TO BUILD WITH CODELABS?</h2>
            <p className="cta-desc">
              Intakes for the Fall 2026 cohort begin soon in September 2026. Join a community of builders, problem solvers, and engineers at JMIT Radaur.
            </p>
            <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal external-apply-btn" style={{ padding: '0.85rem 2.2rem', fontSize: '0.9rem' }}>
              Apply Now &rarr;
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
