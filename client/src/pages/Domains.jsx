import React from 'react';
import { Link } from 'react-router-dom';

const APPLY_URL = "https://docs.google.com/forms/d/e/1FAIpQLScCodeLABS2026/viewform";

export default function Domains() {
  return (
    <main className="section" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="section-head">
          <div className="section-eyebrow">CURRICULUM &amp; TRACKS</div>
          <h1 className="section-title">3 Core Engineering Domains</h1>
          <p className="section-lead">
            CodeLABS specializes in three rigorous learning tracks designed to prepare engineers for top-tier software engineering roles, research labs, and algorithmic competitions.
          </p>
        </div>

        {/* Domain 01: AI/ML */}
        <div id="domain-ai" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '2.5rem 2rem', marginBottom: '2.5rem', boxShadow: 'var(--shadow-black)' }}>
          <div className="hero-tag-row" style={{ marginBottom: '1rem' }}>
            <span className="hero-tag red">DOMAIN 01</span>
            <span className="hero-tag">RESEARCH &amp; DEEP LEARNING</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, color: '#fff', marginBottom: '0.75rem' }}>
            Artificial Intelligence &amp; Machine Learning
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem', maxWidth: '800px' }}>
            Master neural network architectures, computer vision pipelines, natural language processing transformers, and end-to-end MLOps deployment.
          </p>
          <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
            TECH STACK: Python 3.12 • PyTorch • TensorFlow • OpenCV • HuggingFace Transformers • FastAPI • Scikit-Learn
          </div>
        </div>

        {/* Domain 02: Development */}
        <div id="domain-dev" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '2.5rem 2rem', marginBottom: '2.5rem', boxShadow: 'var(--shadow-black)' }}>
          <div className="hero-tag-row" style={{ marginBottom: '1rem' }}>
            <span className="hero-tag red">DOMAIN 02</span>
            <span className="hero-tag">FULLSTACK &amp; ENTERPRISE</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, color: '#fff', marginBottom: '0.75rem' }}>
            Fullstack &amp; Enterprise Development
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem', maxWidth: '800px' }}>
            Architect scalable, production-grade web applications across modern JavaScript ecosystems (MERN/Next.js) and robust enterprise backend systems (Java Spring Boot 3 &amp; PostgreSQL).
          </p>
          <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
            TECH STACK: React 18 • Node.js • Express • MongoDB • Next.js • Java 21 • Spring Boot 3 • PostgreSQL • Docker • Redis
          </div>
        </div>

        {/* Domain 03: DSA & CP */}
        <div id="domain-dsa" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '2.5rem 2rem', marginBottom: '2.5rem', boxShadow: 'var(--shadow-black)' }}>
          <div className="hero-tag-row" style={{ marginBottom: '1rem' }}>
            <span className="hero-tag red">DOMAIN 03</span>
            <span className="hero-tag">ALGORITHMIC MASTERY</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, color: '#fff', marginBottom: '0.75rem' }}>
            Technical (Data Structures &amp; Competitive Programming)
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem', maxWidth: '800px' }}>
            Intensive algorithmic problem solving, dynamic programming patterns, advanced graph theory, and weekly competitive programming contests on LeetCode and Codeforces.
          </p>
          <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
            TECH STACK: C++20 (STL) • Java • Graph Theory • Dynamic Programming • Codeforces • LeetCode
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn-brutal btn-lg">
            Apply for Your Preferred Domain &rarr;
          </a>
        </div>
      </div>
    </main>
  );
}
