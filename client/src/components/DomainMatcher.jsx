import React, { useState } from 'react';
import { getApplyUrl } from '../utils/navigation';

const QUESTIONS = [
  {
    id: 1,
    question: "What type of technical software challenges excite you the most?",
    options: [
      { text: "Training deep neural networks, edge computer vision models, and building LLM/RAG agent systems", domain: "ai" },
      { text: "Architecting end-to-end fullstack platforms, distributed REST APIs, and reactive frontend interfaces", domain: "dev" },
      { text: "Solving complex algorithmic problems, dynamic programming, and optimizing runtime time/space complexity", domain: "dsa" }
    ]
  },
  {
    id: 2,
    question: "Which core programming languages and toolchains do you prefer working with?",
    options: [
      { text: "Python, PyTorch, TensorFlow, OpenCV, NumPy, and Hugging Face Transformers", domain: "ai" },
      { text: "React 19, Node.js, Express, MongoDB, and Java 21 Enterprise systems", domain: "dev" },
      { text: "Modern C++20 (STL), Java Collections, and competitive online contest judges", domain: "dsa" }
    ]
  },
  {
    id: 3,
    question: "What kind of capstone achievement do you want to feature on your resume?",
    options: [
      { text: "Real-time edge vision inference pipeline or specialized domain RAG copilot", domain: "ai" },
      { text: "Production enterprise SaaS platform with secure auth, cloud hosting, and relational/NoSQL databases", domain: "dev" },
      { text: "300+ LeetCode problems solved with high competitive rating on Codeforces & LeetCode", domain: "dsa" }
    ]
  },
  {
    id: 4,
    question: "When you analyze a system bottleneck or bug, where do you focus first?",
    options: [
      { text: "Loss curve convergence, gradient stability, tensor matrix dimensions, and inference latency", domain: "ai" },
      { text: "Network payload latency, database query indexing, API endpoints, and client-side state lifecycles", domain: "dev" },
      { text: "Asymptotic Big-O time and space bounds, recursion stack depth, and edge-case invariants", domain: "dsa" }
    ]
  },
  {
    id: 5,
    question: "What is your primary long-term engineering career trajectory?",
    options: [
      { text: "AI/ML Engineer, Applied Data Scientist, or Computer Vision Researcher", domain: "ai" },
      { text: "Full Stack Software Engineer, Backend Systems Architect, or Cloud Application Developer", domain: "dev" },
      { text: "Core SDE at top-tier product companies (FAANG/MAANG) & Competitive Programmer", domain: "dsa" }
    ]
  }
];

const DOMAIN_PROFILES = {
  ai: {
    id: 'ai',
    title: "Artificial Intelligence & Machine Learning",
    trackNumber: "01",
    badge: "RECOMMENDED SPECIALIZATION • AI & ML",
    anchor: "#domain-ai",
    summary: "Your engineering inclination leans strongly toward machine intelligence, tensor operations, computer vision, and modern NLP. In this track, you will master neural network architectures, real-time edge vision pipelines, and production MLOps deployment.",
    coreTech: ["Python", "PyTorch", "TensorFlow", "OpenCV", "Hugging Face", "Vector DBs & RAG"]
  },
  dev: {
    id: 'dev',
    title: "Fullstack Development (MERN & Java 21)",
    trackNumber: "02",
    badge: "RECOMMENDED SPECIALIZATION • FULLSTACK DEV",
    anchor: "#domain-dev",
    summary: "Your interests align with building robust production software, scalable backend architectures, distributed data layers, and clean UI engineering. In this track, you will architect fullstack web platforms from ground zero.",
    coreTech: ["React 19", "Node.js", "Express", "MongoDB", "Java 21", "REST APIs", "Docker"]
  },
  dsa: {
    id: 'dsa',
    title: "Technical DSA (C++20 & Java)",
    trackNumber: "03",
    badge: "RECOMMENDED SPECIALIZATION • TECHNICAL DSA",
    anchor: "#domain-dsa",
    summary: "Your engineering mindset excels at rigorous analytical problem solving, discrete math, and algorithmic efficiency. In this track, you will systematically master canonical patterns and prepare for competitive rounds and top-tier technical interviews.",
    coreTech: ["C++20 STL", "Java Collections", "Binary Trees & BSTs", "Graphs & Shortest Paths", "Dynamic Programming", "300+ LeetCode Sprint"]
  }
};

export default function DomainMatcher() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [scores, setScores] = useState({ ai: 0, dev: 0, dsa: 0 });
  const applyUrl = getApplyUrl();

  const handleSelectOption = (domain) => {
    const nextAnswers = [...answers, domain];
    setAnswers(nextAnswers);

    if (currentStep + 1 < QUESTIONS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate weighted score percentages
      const counts = { ai: 0, dev: 0, dsa: 0 };
      nextAnswers.forEach(d => { counts[d] = (counts[d] || 0) + 1; });

      const total = nextAnswers.length;
      const calculatedScores = {
        ai: Math.round((counts.ai / total) * 100),
        dev: Math.round((counts.dev / total) * 100),
        dsa: Math.round((counts.dsa / total) * 100)
      };
      setScores(calculatedScores);

      // Determine top matched domain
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
    setScores({ ai: 0, dev: 0, dsa: 0 });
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
            Take our 5-question diagnostic assessment to discover your optimal engineering specialization at CodeLABS.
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

            <span className="mono text-accent" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
              {result.trackNumber} / TRACK
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', color: '#faf9f5', fontWeight: 500, margin: '0.2rem 0 0.85rem' }}>
              {result.title}
            </h3>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '1.5rem' }}>
              {result.summary}
            </p>

            {/* Diagnostic Match Breakdown Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '0.85rem',
              background: 'rgba(0, 0, 0, 0.25)',
              padding: '1.25rem',
              borderRadius: 'var(--radius-card-sm)',
              border: 'var(--border-subtle)',
              marginBottom: '1.75rem'
            }}>
              <div>
                <span className="mono text-muted" style={{ fontSize: '0.68rem', display: 'block' }}>TRACK 01: AI &amp; ML</span>
                <div style={{ color: scores.ai >= 50 ? 'var(--accent-red-bright)' : '#faf9f5', fontWeight: 700, fontSize: '1.1rem', marginTop: '0.15rem' }}>
                  {scores.ai}% Match
                </div>
              </div>

              <div>
                <span className="mono text-muted" style={{ fontSize: '0.68rem', display: 'block' }}>TRACK 02: FULLSTACK DEV</span>
                <div style={{ color: scores.dev >= 50 ? 'var(--accent-red-bright)' : '#faf9f5', fontWeight: 700, fontSize: '1.1rem', marginTop: '0.15rem' }}>
                  {scores.dev}% Match
                </div>
              </div>

              <div>
                <span className="mono text-muted" style={{ fontSize: '0.68rem', display: 'block' }}>TRACK 03: TECHNICAL DSA</span>
                <div style={{ color: scores.dsa >= 50 ? 'var(--accent-red-bright)' : '#faf9f5', fontWeight: 700, fontSize: '1.1rem', marginTop: '0.15rem' }}>
                  {scores.dsa}% Match
                </div>
              </div>
            </div>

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
