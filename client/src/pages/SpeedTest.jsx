import React, { useEffect } from 'react';
import { setPageSEO } from '../utils/seo';

export default function SpeedTest() {
  useEffect(() => {
    setPageSEO({
      title: 'Internet Speed Test',
      description: 'Official CodeLABS Internet Speed Test portal for JMIT Radaur. Measure download, upload, ping, and jitter.',
      path: '/speed'
    });
  }, []);

  return (
    <main className="section" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <div className="container" style={{ maxWidth: '1160px' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h1
            className="hero-title"
            style={{
              fontFamily: 'var(--font-serif)',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              fontSize: 'clamp(2rem, 5vw, 3.2rem)',
              marginBottom: '0.5rem',
              lineHeight: 1.08
            }}
          >
            Internet <span style={{ color: 'var(--accent-red-bright)' }}>Speed Test</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', margin: 0 }}>
            Measure your network download, upload, latency, and jitter directly from CodeLABS.
          </p>
        </div>

        <section
          aria-label="Internet speed test"
          style={{
            width: '100%',
            overflow: 'hidden',
            border: '1px solid #dce3ee',
            borderRadius: '20px',
            background: '#f7f9fc',
            boxShadow: '0 18px 55px rgba(0, 0, 0, 0.28)'
          }}
        >
          <iframe
            title="CodeLABS Internet Speed Test"
            src="https://mehla.speedtestcustom.com"
            width="100%"
            height="650"
            frameBorder="0"
            style={{
              display: 'block',
              width: '100%',
              height: '650px',
              border: 0,
              background: '#f7f9fc',
              colorScheme: 'light'
            }}
          />
        </section>
      </div>
    </main>
  );
}
