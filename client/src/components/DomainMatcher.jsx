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
    badge: "RECOMMENDED TRACK • AI & ML",
    anchor: "#domain-ai",
    summary: "Your engineering inclination leans strongly toward machine intelligence, tensor operations, computer vision, and modern NLP. In this track, you will master neural network architectures, real-time edge vision pipelines, and production MLOps deployment.",
    coreTech: ["Python", "PyTorch", "TensorFlow", "OpenCV", "Hugging Face", "Vector DBs & RAG"]
  },
  dev: {
    id: 'dev',
    title: "Fullstack Development (MERN & Java 21)",
    trackNumber: "02",
    badge: "RECOMMENDED TRACK • FULLSTACK DEV",
    anchor: "#domain-dev",
    summary: "Your interests align with building robust production software, scalable backend architectures, distributed data layers, and clean UI engineering. In this track, you will architect fullstack web platforms from ground zero.",
    coreTech: ["React 19", "Node.js", "Express", "MongoDB", "Java 21", "REST APIs", "Docker"]
  },
  dsa: {
    id: 'dsa',
    title: "Technical DSA (C++20 & Java)",
    trackNumber: "03",
    badge: "RECOMMENDED TRACK • TECHNICAL DSA",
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

  const progressPercent = Math.round(((currentStep) / QUESTIONS.length) * 100);

  return (
    <section className="quiz-section">
      <div className="quiz-container">
        <div className="quiz-header">
          <span className="section-eyebrow" style={{ fontSize: '0.68rem', marginBottom: '0.2rem' }}>
            DIAGNOSTIC ADVISOR
          </span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.3rem, 3.2vw, 1.75rem)', color: 'var(--text-primary)', margin: '0.15rem 0 0.35rem', lineHeight: 1.25 }}>
            Which engineering track suits you best?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', maxWidth: '520px', margin: '0 auto', lineHeight: 1.4 }}>
            Take our 5-question diagnostic assessment to discover your optimal engineering specialization at CodeLABS.
          </p>
        </div>

        {!result ? (
          <div className="quiz-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-red)' }}>
                QUESTION {currentStep + 1} OF {QUESTIONS.length}
              </span>
              <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-dark-muted)' }}>
                {progressPercent}% Complete
              </span>
            </div>

            <div className="quiz-progress-track">
              <div 
                className="quiz-progress-fill" 
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>

            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.15rem, 2.5vw, 1.35rem)', color: 'var(--text-dark)', fontWeight: 400, lineHeight: 1.3, letterSpacing: '-0.01em', marginBottom: '1rem' }}>
              {QUESTIONS[currentStep].question}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {QUESTIONS[currentStep].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(opt.domain)}
                  className="quiz-opt-btn"
                >
                  <span className="quiz-opt-num">
                    0{idx + 1}
                  </span>
                  <span style={{ flex: 1, fontFamily: 'var(--font-sans)', fontSize: '0.88rem', letterSpacing: '-0.005em' }}>{opt.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="quiz-card-result">
            <div style={{ marginBottom: '0.65rem' }}>
              <span className="quiz-badge">
                {result.badge}
              </span>
            </div>

            <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-red)' }}>
              {result.trackNumber} / TRACK
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.3rem, 3.2vw, 1.65rem)', color: 'var(--text-dark)', fontWeight: 400, letterSpacing: '-0.01em', margin: '0.15rem 0 0.5rem' }}>
              {result.title}
            </h3>

            <p style={{ color: '#3b4f68', fontSize: '0.86rem', lineHeight: 1.5, marginBottom: '0.85rem' }}>
              {result.summary}
            </p>

            {/* Diagnostic Match Breakdown Grid */}
            <div className="quiz-scores-grid">
              <div className="quiz-score-item">
                <span className="mono" style={{ fontSize: '0.65rem', display: 'block', color: 'var(--text-dark-muted)' }}>TRACK 01: AI &amp; ML</span>
                <div style={{ color: scores.ai >= 50 ? 'var(--accent-red)' : 'var(--text-dark)', fontWeight: 700, fontSize: '0.95rem', marginTop: '0.1rem' }}>
                  {scores.ai}% Match
                </div>
              </div>

              <div className="quiz-score-item">
                <span className="mono" style={{ fontSize: '0.65rem', display: 'block', color: 'var(--text-dark-muted)' }}>TRACK 02: FULLSTACK</span>
                <div style={{ color: scores.dev >= 50 ? 'var(--accent-red)' : 'var(--text-dark)', fontWeight: 700, fontSize: '0.95rem', marginTop: '0.1rem' }}>
                  {scores.dev}% Match
                </div>
              </div>

              <div className="quiz-score-item">
                <span className="mono" style={{ fontSize: '0.65rem', display: 'block', color: 'var(--text-dark-muted)' }}>TRACK 03: TECHNICAL DSA</span>
                <div style={{ color: scores.dsa >= 50 ? 'var(--accent-red)' : 'var(--text-dark)', fontWeight: 700, fontSize: '0.95rem', marginTop: '0.1rem' }}>
                  {scores.dsa}% Match
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '0.85rem' }}>
              <span className="mono" style={{ fontSize: '0.68rem', display: 'block', marginBottom: '0.35rem', color: 'var(--text-dark-muted)' }}>
                PRIMARY TECHNOLOGIES COVERED:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {result.coreTech.map((tech, i) => (
                  <span key={i} className="quiz-tech-pill">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="quiz-action-bar">
              <button
                type="button"
                onClick={() => scrollToDomain(result.anchor)}
                className="quiz-btn-dark"
              >
                Inspect Curriculum &darr;
              </button>
              <a
                href={applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="quiz-btn-outline external-apply-btn"
              >
                Apply for Intake &rarr;
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="quiz-btn-retake"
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

