import React, { useState } from 'react';
import { getApplyUrl } from '../utils/navigation';

const QUESTIONS = [
  {
    id: 1,
    question: "What type of technical engineering problems excite you the most?",
    options: [
      { text: "Training deep neural networks, computer vision models, and building LLM/RAG copilots", domain: "ai" },
      { text: "Architecting end-to-end fullstack platforms, REST APIs, databases, and responsive UI systems", domain: "dev" },
      { text: "Mastering asymptotic time/space complexities, graph traversals, and dynamic programming", domain: "dsa" }
    ]
  },
  {
    id: 2,
    question: "What is your preferred core language and technology stack?",
    options: [
      { text: "Python, PyTorch, OpenCV, NumPy, and Hugging Face Transformers", domain: "ai" },
      { text: "JavaScript / TypeScript, React, Node.js, Express, MongoDB, and Java 21", domain: "dev" },
      { text: "Modern C++ (STL) or Core Java for high-speed algorithmic problem solving", domain: "dsa" }
    ]
  },
  {
    id: 3,
    question: "What major benchmark or capstone do you want to highlight on your resume?",
    options: [
      { text: "Production-ready edge computer vision pipeline or domain-specific AI assistant", domain: "ai" },
      { text: "Enterprise SaaS platform with secure auth, cloud deployment, and relational/NoSQL schemas", domain: "dev" },
      { text: "300+ LeetCode problems solved with top contest ranking on Codeforces & LeetCode", domain: "dsa" }
    ]
  }
];

const DOMAIN_PROFILES = {
  ai: {
    title: "Track 01: Artificial Intelligence & Machine Learning",
    badge: "RECOMMENDED TRACK • AI & ML",
    anchor: "#domain-ai",
    summary: "Your engineering inclination leans strongly toward machine intelligence, tensor operations, computer vision, and modern NLP. In this track, you'll master neural network architectures and production MLOps pipelines.",
    coreTech: ["Python", "PyTorch", "OpenCV", "Transformers", "RAG / Vector DBs"]
  },
  dev: {
    title: "Track 02: Fullstack Systems & Cloud Engineering",
    badge: "RECOMMENDED TRACK • FULLSTACK DEV",
    anchor: "#domain-dev",
    summary: "Your interests align with building production software, robust backend architectures, distributed data layers, and clean UI engineering. In this track, you'll build fullstack web platforms from scratch.",
    coreTech: ["React", "Node.js", "Express", "MongoDB", "Java 21", "REST APIs"]
  },
  dsa: {
    title: "Track 03: Technical Data Structures & Algorithms",
    badge: "RECOMMENDED TRACK • ALGORITHMIC DSA",
    anchor: "#domain-dsa",
    summary: "Your engineering mindset excels at analytical problem solving, discrete math, and algorithmic efficiency. In this track, you'll prepare for high-bar technical interviews and competitive programming rounds.",
    coreTech: ["C++ (STL)", "Binary Trees", "Graphs & Shortest Paths", "Dynamic Programming", "LeetCode Sprint"]
  }
};

export default function DomainMatcher() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const applyUrl = getApplyUrl();

  const handleSelectOption = (domain) => {
    const nextAnswers = [...answers, domain];
    setAnswers(nextAnswers);

    if (currentStep + 1 < QUESTIONS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate highest score
      const counts = { ai: 0, dev: 0, dsa: 0 };
      nextAnswers.forEach(d => { counts[d] = (counts[d] || 0) + 1; });

      let topDomain = 'dev';
      let maxCount = -1;
      Object.entries(counts).forEach(([dom, count]) => {
        if (count > maxCount) {
          maxCount = count;
          topDomain = dom;
        }
      });

      setResult(DOMAIN_PROFILES[topDomain]);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers([]);
    setResult(null);
  };

  const scrollToDomain = (anchor) => {
    const el = document.querySelector(anchor);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="section" style={{ padding: '2.5rem 0', borderTop: 'var(--border-subtle)', borderBottom: 'var(--border-subtle)', background: 'rgba(255, 255, 255, 0.015)' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span className="section-eyebrow">DIAGNOSTIC ADVISOR</span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.85rem, 4vw, 2.5rem)', color: '#faf9f5', margin: '0.25rem 0 0.5rem' }}>
            Which engineering track suits you best?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '580px', margin: '0 auto' }}>
            Take our 3-question diagnostic assessment to discover your optimal specialization at CodeLABS.
          </p>
        </div>

        {!result ? (
          <div className="claude-card" style={{ padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span className="mono text-accent" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                QUESTION {currentStep + 1} OF {QUESTIONS.length}
              </span>
              <span className="mono text-muted" style={{ fontSize: '0.75rem' }}>
                Progress: {Math.round(((currentStep) / QUESTIONS.length) * 100)}%
              </span>
            </div>

            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: '#faf9f5', fontWeight: 500, lineHeight: 1.4, marginBottom: '1.75rem' }}>
              {QUESTIONS[currentStep].question}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {QUESTIONS[currentStep].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(opt.domain)}
                  style={{
                    textAlign: 'left',
                    padding: '1.1rem 1.35rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card-sm)',
                    color: '#faf9f5',
                    fontSize: '0.92rem',
                    lineHeight: 1.5,
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'rgba(188, 54, 62, 0.12)';
                    e.currentTarget.style.borderColor = 'rgba(188, 54, 62, 0.4)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  }}
                >
                  <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>
                    0{idx + 1}
                  </span>
                  <span>{opt.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="claude-card" style={{ padding: '2.5rem 2rem', background: 'linear-gradient(180deg, #1c1c1a 0%, #151514 100%)', border: '1px solid rgba(188, 54, 62, 0.35)' }}>
            <div style={{ marginBottom: '1rem' }}>
              <span className="dark-pill" style={{ color: 'var(--accent-red-bright)', borderColor: 'rgba(188, 54, 62, 0.4)' }}>
                {result.badge}
              </span>
            </div>

            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', color: '#faf9f5', fontWeight: 500, marginBottom: '0.75rem' }}>
              {result.title}
            </h3>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '1.5rem' }}>
              {result.summary}
            </p>

            <div style={{ marginBottom: '2rem' }}>
              <span className="mono text-muted" style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.5rem' }}>
                PRIMARY TECHNOLOGIES COVERED:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {result.coreTech.map((tech, i) => (
                  <span key={i} className="dark-pill" style={{ fontSize: '0.78rem' }}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <button
                type="button"
                onClick={() => scrollToDomain(result.anchor)}
                className="btn-white"
              >
                Inspect Curriculum Details &darr;
              </button>
              <a
                href={applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline external-apply-btn"
              >
                Apply for Intake &rarr;
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="btn-outline btn-sm"
                style={{ marginLeft: 'auto' }}
              >
                Retake Diagnostic
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
