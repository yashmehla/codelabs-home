import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { verifyCertificate } from '../services/api';

export default function VerifyCertificate() {
  const { certId: paramCertId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Query parameter fallback support: ?ID=..., ?id=..., ?certId=..., ?certificateId=...
  const queryCertId = 
    searchParams.get('ID') || 
    searchParams.get('id') || 
    searchParams.get('certId') || 
    searchParams.get('certificateId') || 
    searchParams.get('cert') || 
    '';

  const initialId = paramCertId || queryCertId || '';

  const [searchInput, setSearchInput] = useState(initialId);
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const targetId = paramCertId || queryCertId;
    if (targetId) {
      setSearchInput(targetId);
      performVerification(targetId);
    }
  }, [paramCertId, queryCertId]);

  const performVerification = async (id) => {
    const cleanId = id.trim();
    if (!cleanId) return;

    setLoading(true);
    setSearched(true);
    setErrorMsg('');
    setCertificate(null);

    try {
      const res = await verifyCertificate(cleanId);
      if (res && res.data) {
        setCertificate(res.data);
      } else {
        setErrorMsg('No active certificate found matching this Certificate ID.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Certificate verification failed or record is invalid.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/verify/${encodeURIComponent(searchInput.trim())}`, { replace: true });
      performVerification(searchInput.trim());
    }
  };

  const copyVerifyLink = () => {
    if (!certificate) return;
    const url = `${window.location.origin}/verify/${certificate.certificateId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <main style={{ minHeight: '80vh', padding: '4.5rem 0 3.5rem' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        {/* Verification Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="section-eyebrow">TRUST &amp; CREDENTIAL VERIFICATION</span>
          <h1 className="section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', margin: '0.35rem 0 0.75rem' }}>
            Verify Credentials
          </h1>
          <p className="section-lead mx-auto" style={{ maxWidth: '620px' }}>
            Verify the authenticity of completion certificates, hackathon rankings, and leadership credentials issued by <span className="brand-wordmark" style={{ display: 'inline-flex', verticalAlign: 'baseline', transform: 'none' }}><span className="brand-code" style={{ fontSize: 'inherit' }}>Code</span><span className="brand-labs" style={{ fontSize: 'inherit' }}>LABS</span></span> at JMIT Radaur.
          </p>
        </div>

        {/* Search Bar */}
        <div className="claude-card" style={{ padding: '1.75rem 2rem', marginBottom: '2.25rem' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Enter Certificate ID (e.g. CL-2026-FSD-042 or CL-EVE-9982)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{
                flex: 1,
                minWidth: '240px',
                padding: '0.85rem 1.25rem',
                background: 'rgba(255, 255, 255, 0.04)',
                border: 'var(--border-subtle)',
                borderRadius: 'var(--radius-pill)',
                color: '#ffffff',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              className="btn-white"
              disabled={loading}
              style={{ padding: '0.85rem 1.75rem' }}
            >
              {loading ? 'Verifying...' : 'Verify Credential \u2192'}
            </button>
          </form>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.85rem', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span>Certificate IDs are formatted with prefix <code>CL-</code></span>
            <span>Official CodeLABS Registry</span>
          </div>
        </div>

        {/* State: Loading */}
        {loading && (
          <div className="verify-cert-panel" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
            <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid rgba(0,0,0,0.1)', borderTopColor: 'var(--accent-red)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ marginTop: '1.25rem', color: '#6a6861', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
              Querying cryptographically signed registry records...
            </p>
          </div>
        )}

        {/* State: Verified Certificate Found (Claude Warm White Verified Credential) */}
        {!loading && certificate && (
          <article className="verify-cert-panel">
            {/* Top Verification Status Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.08)', paddingBottom: '1.25rem', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span className="verify-badge-chip">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                  OFFICIALLY VERIFIED &amp; AUTHENTIC
                </span>
              </div>
              <span className="mono" style={{ color: '#6a6861', fontSize: '0.75rem', fontWeight: 600 }}>
                ISSUED BY CODELABS CSE • JMIT
              </span>
            </div>

            {/* Recipient Header with Seal */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', margin: '1rem 0 2rem' }}>
              <div className="verify-seal-badge" style={{ marginBottom: '1rem' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="7"></circle>
                  <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
                </svg>
              </div>
              <span style={{ color: '#6a6861', fontSize: '0.78rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                THIS CREDENTIAL WAS PROUDLY CONFERRED UPON
              </span>
              <h2 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2rem, 4.5vw, 2.85rem)',
                color: '#141413',
                margin: '0.35rem 0 0.25rem',
                fontWeight: 400
              }}>
                {certificate.studentName}
              </h2>
              {certificate.rollNumber && (
                <div className="mono" style={{ fontSize: '0.88rem', color: 'var(--accent-red)', fontWeight: 600 }}>
                  Roll No / ID: {certificate.rollNumber}
                </div>
              )}
            </div>

            {/* Credential Attributes Grid */}
            <div className="verify-attr-grid">
              <div>
                <span className="mono" style={{ fontSize: '0.7rem', color: '#6a6861', display: 'block' }}>EVENT / PROGRAM</span>
                <div style={{ color: '#141413', fontWeight: 600, fontSize: '0.96rem', marginTop: '0.25rem' }}>
                  {certificate.eventOrDomain}
                </div>
              </div>

              <div>
                <span className="mono" style={{ fontSize: '0.7rem', color: '#6a6861', display: 'block' }}>RECOGNITION / ROLE</span>
                <div style={{ color: 'var(--accent-red)', fontWeight: 700, fontSize: '0.96rem', marginTop: '0.25rem' }}>
                  {certificate.roleOrRank || 'Certificate of Completion'}
                </div>
              </div>

              {certificate.track && (
                <div>
                  <span className="mono" style={{ fontSize: '0.7rem', color: '#6a6861', display: 'block' }}>SPECIALIZATION / TRACK</span>
                  <div style={{ color: '#141413', fontWeight: 500, fontSize: '0.96rem', marginTop: '0.25rem' }}>
                    {certificate.track}
                  </div>
                </div>
              )}

              <div>
                <span className="mono" style={{ fontSize: '0.7rem', color: '#6a6861', display: 'block' }}>ISSUE DATE</span>
                <div className="mono" style={{ color: '#52504a', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  {new Date(certificate.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            {/* Certificate ID & Action Bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid rgba(0,0,0,0.08)'
            }}>
              <div className="mono" style={{ fontSize: '0.82rem', color: '#6a6861' }}>
                ID: <span style={{ color: '#141413', fontWeight: 700 }}>{certificate.certificateId}</span>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={copyVerifyLink}
                  className="event-cal-btn"
                  style={{ fontSize: '0.8rem', padding: '0.55rem 1rem' }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>{copied ? 'Link Copied!' : 'Copy Verification Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="quiz-btn-dark"
                  style={{ fontSize: '0.8rem', padding: '0.55rem 1rem' }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9"></polyline>
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                    <rect x="6" y="14" width="12" height="8"></rect>
                  </svg>
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          </article>
        )}

        {/* State: Error / Not Found */}
        {!loading && searched && !certificate && errorMsg && (
          <div className="verify-cert-panel" style={{
            padding: '2.5rem 2rem',
            textAlign: 'center',
            border: '1px solid rgba(220, 38, 38, 0.25)',
            background: '#fff8f8'
          }}>
            <span style={{
              display: 'inline-block',
              padding: '0.25rem 0.75rem',
              borderRadius: 'var(--radius-pill)',
              background: '#fee2e2',
              color: '#b91c1c',
              fontSize: '0.72rem',
              fontWeight: 700,
              fontFamily: 'var(--font-mono)',
              marginBottom: '1rem'
            }}>
              RECORD STATUS: UNRESOLVED
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', color: '#141413', fontWeight: 400, marginBottom: '0.5rem' }}>
              Credential Verification Unsuccessful
            </h3>
            <p style={{ color: '#52504a', fontSize: '0.88rem', maxWidth: '520px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
              {errorMsg} Please verify that the Certificate ID is typed accurately, including hyphens (e.g. <code>CL-2026-FSD-042</code>).
            </p>
            <p style={{ fontSize: '0.82rem', color: '#6a6861' }}>
              Need assistance? Reach out to the Executive Council at <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red)', fontWeight: 600 }}>codelabs@jmit.ac.in</a>.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
