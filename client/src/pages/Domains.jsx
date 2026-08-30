import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const APPLY_URL = "https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform";

export default function Domains() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  return (
    <main className="section">
      <div className="container">
        <div className="section-head">
          <div className="section-eyebrow">CURRICULUM &amp; TRACKS</div>
          <h1 className="section-title">The 3 Core Domains</h1>
          <p className="section-lead">
            CodeLABS is structured into 3 dedicated technical tracks at JMIT Radaur. Explore each domain's curriculum, tools, and project tracks.
          </p>
        </div>

        {/* DOMAIN 01: AI & ML */}
        <div className="domain-spec-block" id="domain-ai">
          <div className="domain-spec-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="domain-badge-id">DOMAIN 01</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
                AI &amp; Machine Learning
              </h2>
            </div>
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
              Track: Intelligence &amp; Data
            </div>
          </div>

          <div className="domain-spec-body">
            <div className="spec-columns">
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginBottom: '0.45rem' }}>
                  Domain Scope &amp; Objectives
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  The AI and ML domain introduces students to modern machine learning concepts, data science, neural networks, computer vision, and natural language processing. Members learn to work with real-world datasets and build practical intelligent applications.
                </p>

                <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase' }}>
                  LEARNING TRACK MODULES:
                </div>
                <ul className="spec-list">
                  <li className="spec-item">
                    <span className="spec-item-num">01.</span>
                    <span><strong>Python &amp; Data Foundations:</strong> NumPy, Pandas, Matplotlib, exploratory data analysis, and mathematical fundamentals.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">02.</span>
                    <span><strong>Machine Learning Algorithms:</strong> Regression, classification, clustering, decision trees, and model evaluation using Scikit-Learn.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">03.</span>
                    <span><strong>Deep Learning &amp; Neural Networks:</strong> PyTorch and TensorFlow fundamentals, Convolutional Neural Networks for vision, and transfer learning.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">04.</span>
                    <span><strong>NLP &amp; Modern AI Applications:</strong> Text processing, sentiment analysis, Hugging Face transformers, and integrating AI models into web apps.</span>
                  </li>
                </ul>
              </div>

              <div>
                <div style={{ background: 'rgba(12, 15, 23, 0.85)', border: '1px solid var(--border-bold)', padding: '1.25rem', marginBottom: '1.25rem' }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '0.65rem', textTransform: 'uppercase' }}>
                    PRIMARY TOOLCHAIN:
                  </div>
                  <div className="matrix-pills">
                    <span className="matrix-pill">Python</span>
                    <span className="matrix-pill">PyTorch</span>
                    <span className="matrix-pill">TensorFlow</span>
                    <span className="matrix-pill">Scikit-Learn</span>
                    <span className="matrix-pill">OpenCV</span>
                    <span className="matrix-pill">Pandas / NumPy</span>
                    <span className="matrix-pill">Hugging Face</span>
                  </div>
                </div>

                <div style={{ background: 'rgba(12, 15, 23, 0.85)', border: '1px solid var(--border-bold)', padding: '1.25rem' }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-red-bright)', fontWeight: 800, marginBottom: '0.45rem' }}>
                    SAMPLE PROJECTS:
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    Campus sentiment tracker, real-time object detection apps, student question-answering assistants, and Kaggle competition entries.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* DOMAIN 02: DEVELOPMENT */}
        <div className="domain-spec-block" id="domain-dev">
          <div className="domain-spec-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="domain-badge-id">DOMAIN 02</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
                Development (Frontend, Backend, Fullstack)
              </h2>
            </div>
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
              Track: MERN &amp; Java Fullstack
            </div>
          </div>

          <div className="domain-spec-body">
            <div className="spec-columns">
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginBottom: '0.45rem' }}>
                  Domain Scope &amp; Objectives
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  The Development domain covers modern web and software engineering across both popular fullstack ecosystems: <strong>MERN Stack (MongoDB, Express, React, Node.js)</strong> and <strong>Java Enterprise Development (Core Java, Spring Boot, REST APIs, Microservices)</strong>. Students build full real-world applications from UI to database.
                </p>

                <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase' }}>
                  LEARNING TRACK MODULES:
                </div>
                <ul className="spec-list">
                  <li className="spec-item">
                    <span className="spec-item-num">01.</span>
                    <span><strong>Frontend Engineering:</strong> HTML5, CSS3, Modern JavaScript, React, Next.js, and responsive UI design systems.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">02.</span>
                    <span><strong>MERN Stack Backend:</strong> Node.js, Express REST APIs, MongoDB, JWT authentication, and middleware architecture.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">03.</span>
                    <span><strong>Java Backend &amp; Spring Boot:</strong> Core Java, OOP design, Spring Boot 3, Spring Data JPA, Hibernate, and enterprise microservices.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">04.</span>
                    <span><strong>Databases &amp; Deployment:</strong> SQL (MySQL, PostgreSQL), NoSQL (MongoDB), Git/GitHub collaboration, Docker basics, and cloud deployment.</span>
                  </li>
                </ul>
              </div>

              <div>
                <div style={{ background: 'rgba(12, 15, 23, 0.85)', border: '1px solid var(--border-bold)', padding: '1.25rem', marginBottom: '1.25rem' }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '0.65rem', textTransform: 'uppercase' }}>
                    PRIMARY TOOLCHAIN:
                  </div>
                  <div className="matrix-pills">
                    <span className="matrix-pill">React &amp; Next.js</span>
                    <span className="matrix-pill">Node.js &amp; Express</span>
                    <span className="matrix-pill">Java</span>
                    <span className="matrix-pill">Spring Boot</span>
                    <span className="matrix-pill">MongoDB</span>
                    <span className="matrix-pill">PostgreSQL</span>
                    <span className="matrix-pill">REST APIs</span>
                    <span className="matrix-pill">Git / GitHub</span>
                  </div>
                </div>

                <div style={{ background: 'rgba(12, 15, 23, 0.85)', border: '1px solid var(--border-bold)', padding: '1.25rem' }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-red-bright)', fontWeight: 800, marginBottom: '0.45rem' }}>
                    SAMPLE PROJECTS:
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    Fullstack club management portal, event ticket booking systems, campus marketplace, and Spring Boot REST microservices.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* DOMAIN 03: TECHNICAL (DSA) */}
        <div className="domain-spec-block" id="domain-dsa">
          <div className="domain-spec-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="domain-badge-id">DOMAIN 03</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
                Technical (DSA in C++ &amp; Java)
              </h2>
            </div>
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
              Track: Algorithms &amp; Competitive Programming
            </div>
          </div>

          <div className="domain-spec-body">
            <div className="spec-columns">
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginBottom: '0.45rem' }}>
                  Domain Scope &amp; Objectives
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  The Technical domain focuses on building deep problem-solving skills through Data Structures, Algorithms, and Competitive Programming in both <strong>C++</strong> and <strong>Java</strong>. Members participate in regular coding contests and technical interview prep.
                </p>

                <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase' }}>
                  LEARNING TRACK MODULES:
                </div>
                <ul className="spec-list">
                  <li className="spec-item">
                    <span className="spec-item-num">01.</span>
                    <span><strong>Core Data Structures:</strong> Arrays, Strings, Linked Lists, Stacks, Queues, Hash Tables, and C++ STL / Java Collections.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">02.</span>
                    <span><strong>Essential Algorithms:</strong> Searching, Sorting, Two-Pointers, Sliding Window, Recursion, and Backtracking.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">03.</span>
                    <span><strong>Advanced Concepts:</strong> Trees, Binary Search Trees, Graphs (BFS, DFS, Dijkstra, MST), Dynamic Programming, and Greedy algorithms.</span>
                  </li>
                  <li className="spec-item">
                    <span className="spec-item-num">04.</span>
                    <span><strong>Competitive Programming:</strong> Time &amp; Space complexity optimization, Number Theory, Bit Manipulation, and weekly contests.</span>
                  </li>
                </ul>
              </div>

              <div>
                <div style={{ background: 'rgba(12, 15, 23, 0.85)', border: '1px solid var(--border-bold)', padding: '1.25rem', marginBottom: '1.25rem' }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '0.65rem', textTransform: 'uppercase' }}>
                    PRIMARY TOOLCHAIN:
                  </div>
                  <div className="matrix-pills">
                    <span className="matrix-pill">C++20</span>
                    <span className="matrix-pill">C++ STL</span>
                    <span className="matrix-pill">Java 21</span>
                    <span className="matrix-pill">Java Collections</span>
                    <span className="matrix-pill">LeetCode</span>
                    <span className="matrix-pill">Codeforces</span>
                    <span className="matrix-pill">CodeChef</span>
                    <span className="matrix-pill">GeeksforGeeks</span>
                  </div>
                </div>

                <div style={{ background: 'rgba(12, 15, 23, 0.85)', border: '1px solid var(--border-bold)', padding: '1.25rem' }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-red-bright)', fontWeight: 800, marginBottom: '0.45rem' }}>
                    SAMPLE CONTESTS &amp; GOALS:
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    Weekly peer coding rounds, ICPC preparation, LeetCode contest leaderboards, and technical interview mock rounds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal btn-lg external-apply-btn">
            Apply for Your Preferred Domain &rarr;
          </a>
        </div>
      </div>
    </main>
  );
}
