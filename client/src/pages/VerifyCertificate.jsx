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
          <span className="section-eyebrow">CODELABS TRUST &amp; CREDENTIAL VERIFICATION</span>
          <h1 className="section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', margin: '0.35rem 0 0.75rem' }}>
            Verify Credentials
          </h1>
          <p className="section-lead mx-auto" style={{ maxWidth: '620px' }}>
            Verify the authenticity of completion certificates, hackathon rankings, and leadership credentials issued by CodeLABS at JMIT Radaur.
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
              {loading ? 'Verifying...' : 'Verify Credential →'}
            </button>
          </form>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.85rem', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span>Certificate IDs are case-sensitive and formatted with prefix <code>CL-</code></span>
            <span>Tamper-evident verification system</span>
          </div>
        </div>

        {/* State: Loading */}
        {loading && (
          <div className="claude-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
            <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--accent-red-bright)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
              Querying immutable registry records...
            </p>
          </div>
        )}

        {/* State: Verified Certificate Found */}
        {!loading && certificate && (
          <div className="claude-card certificate-card" style={{
            padding: '2.5rem',
            background: 'linear-gradient(180deg, #1b1b19 0%, #161615 100%)',
            border: '1px solid rgba(34, 197, 94, 0.35)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45)',
            position: 'relative'
          }}>
            {/* Top Status Banner */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '1.25rem', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  background: 'rgba(34, 197, 94, 0.15)',
                  border: '1px solid rgba(34, 197, 94, 0.4)',
                  color: '#4ade80',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)'
                }}>
                  OFFICIALLY VERIFIED &amp; AUTHENTIC
                </span>
              </div>
              <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                ISSUED BY CODELABS CSE • JMIT
              </span>
            </div>

            {/* Recipient Headline */}
            <div style={{ textAlign: 'center', margin: '1.5rem 0 2rem' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                THIS CREDENTIAL WAS PROUDLY CONFERRED UPON
              </span>
              <h2 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.9rem, 4vw, 2.75rem)',
                color: '#faf9f5',
                margin: '0.5rem 0 0.35rem',
                fontWeight: 500
              }}>
                {certificate.studentName}
              </h2>
              {certificate.rollNumber && (
                <div className="mono text-terracotta" style={{ fontSize: '0.88rem' }}>
                  Roll No / ID: {certificate.rollNumber}
                </div>
              )}
            </div>

            {/* Credential Attributes Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem',
              background: 'rgba(0, 0, 0, 0.25)',
              padding: '1.5rem',
              borderRadius: 'var(--radius-card-sm)',
              border: 'var(--border-subtle)',
              marginBottom: '1.75rem'
            }}>
              <div>
                <span className="mono text-muted" style={{ fontSize: '0.7rem', display: 'block' }}>EVENT / PROGRAM</span>
                <div style={{ color: '#faf9f5', fontWeight: 600, fontSize: '0.95rem', marginTop: '0.2rem' }}>
                  {certificate.eventOrDomain}
                </div>
              </div>

              <div>
                <span className="mono text-muted" style={{ fontSize: '0.7rem', display: 'block' }}>RECOGNITION / ROLE</span>
                <div style={{ color: 'var(--accent-red-bright)', fontWeight: 600, fontSize: '0.95rem', marginTop: '0.2rem' }}>
                  {certificate.roleOrRank || 'Certificate of Completion'}
                </div>
              </div>

              {certificate.track && (
                <div>
                  <span className="mono text-muted" style={{ fontSize: '0.7rem', display: 'block' }}>SPECIALIZATION / TRACK</span>
                  <div style={{ color: '#faf9f5', fontWeight: 500, fontSize: '0.95rem', marginTop: '0.2rem' }}>
                    {certificate.track}
                  </div>
                </div>
              )}

              <div>
                <span className="mono text-muted" style={{ fontSize: '0.7rem', display: 'block' }}>ISSUE DATE</span>
                <div className="mono" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                  {new Date(certificate.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            {/* Certificate ID & Verification Link Action */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                ID: <span style={{ color: '#faf9f5', fontWeight: 600 }}>{certificate.certificateId}</span>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={copyVerifyLink}
                  className="btn-outline btn-sm"
                  style={{ fontSize: '0.78rem' }}
                >
                  {copied ? 'Link Copied' : 'Copy Verification Link'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-white btn-sm"
                  style={{ fontSize: '0.78rem' }}
                >
                  Print / Save Receipt
                </button>
              </div>
            </div>
          </div>
        )}

        {/* State: Error / Not Found */}
        {!loading && searched && !certificate && errorMsg && (
          <div className="claude-card" style={{
            padding: '2.5rem 2rem',
            textAlign: 'center',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            background: 'rgba(239, 68, 68, 0.04)'
          }}>
            <span className="dark-pill" style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.4)', marginBottom: '1rem', display: 'inline-block' }}>
              RECORD STATUS: UNRESOLVED
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: '#f87171', marginBottom: '0.5rem' }}>
              Credential Verification Unsuccessful
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: '520px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
              {errorMsg} Please verify that the Certificate ID is typed accurately, including any hyphens (e.g. <code>CL-2026-FSD-042</code>).
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Need assistance? Reach out to the CodeLABS Executive Council at <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red-bright)' }}>codelabs@jmit.ac.in</a>.
            </p>
          </div>
        )}

        {/* Info Explainer Footer */}
        <div style={{ marginTop: '3.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
          <div className="pipeline-card">
            <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>IMMUTABILITY</span>
            <h4 style={{ marginTop: '0.35rem', color: '#faf9f5' }}>Direct Database Validation</h4>
            <p className="pipeline-info" style={{ marginTop: '0.35rem' }}>
              Every certificate record is signed and validated directly against our central registry to prevent forgery.
            </p>
          </div>

          <div className="pipeline-card">
            <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>INSTANT SHARING</span>
            <h4 style={{ marginTop: '0.35rem', color: '#faf9f5' }}>LinkedIn &amp; Resume Ready</h4>
            <p className="pipeline-info" style={{ marginTop: '0.35rem' }}>
              Include the direct verification link in your resume, portfolio, or LinkedIn profile for instant credential proof.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
