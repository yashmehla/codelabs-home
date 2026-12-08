import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { verifyCertificate } from '../services/api';
import { setPageSEO } from '../utils/seo';
import LabsLogoSvg from '../components/LabsLogoSvg';
import CertificateSheet, { renderCertificateDataUrl } from '../components/CertificateSheet';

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
  const [matchedCerts, setMatchedCerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [showCertPreview, setShowCertPreview] = useState(false);

  useEffect(() => {
    setPageSEO({
      title: 'Certificate & Credential Verification',
      description: 'Official credential verification portal for CodeLABS JMIT Radaur. Verify cohort completion, workshop credentials, and award certificates.',
      path: '/verify'
    });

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
    setMatchedCerts([]);

    try {
      const res = await verifyCertificate(cleanId);
      if (res && res.data) {
        setCertificate(res.data);
        setMatchedCerts(Array.isArray(res.matches) ? res.matches : []);
      } else {
        setErrorMsg('No active certificate found matching this Certificate ID or Roll Number.');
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

  const getLinkedInAddUrl = () => {
    if (!certificate) return 'https://www.linkedin.com';
    const d = certificate.issueDate ? new Date(certificate.issueDate) : new Date();
    const issueYear = d.getUTCFullYear();
    const issueMonth = d.getUTCMonth() + 1;
    const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateId)}`;
    const certName = certificate.roleOrRank && !/^participant$/i.test(certificate.roleOrRank.trim())
      ? `${certificate.eventOrDomain} (${certificate.roleOrRank.trim()})`
      : certificate.eventOrDomain;
    const params = new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: certName,
      organizationName: 'CodeLABS',
      issueYear: String(issueYear),
      issueMonth: String(issueMonth),
      certUrl: verifyUrl,
      certId: certificate.certificateId
    });
    return `https://www.linkedin.com/profile/add?${params.toString()}`;
  };

  const handleDownloadPdf = async () => {
    if (!certificate || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const imgData = await renderCertificateDataUrl(certificate);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
      const safeId = String(certificate.certificateId || 'CodeLABS').replace(/[^a-zA-Z0-9_-]/g, '_');
      pdf.save(`${safeId}_CodeLABS_Certificate.pdf`);
    } catch (err) {
      console.error('Failed to generate certificate PDF:', err);
      alert('Unable to generate PDF right now. Please try Print.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <main style={{ minHeight: '80vh', padding: '2.5rem 0 3.5rem' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        {/* Verification Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 className="section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', margin: '0 0 0.75rem' }}>
            Verify Credentials
          </h1>
          <p className="section-lead mx-auto" style={{ maxWidth: '620px' }}>
            Verify the authenticity of completion certificates, hackathon rankings, and leadership credentials issued by <span className="brand-wordmark" style={{ display: 'inline-flex', verticalAlign: 'baseline', transform: 'none' }}><span className="brand-code" style={{ fontSize: 'inherit' }}>Code</span><LabsLogoSvg style={{ height: '0.73em' }} /></span> at JMIT Radaur.
          </p>
        </div>

        {/* Search Bar */}
        <div className="claude-card verify-search-card spotlight-surface">
          <form onSubmit={handleSubmit} className="verify-search-form">
            <span className="verify-search-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </span>
            <input
              type="text"
              placeholder="Enter Certificate ID or Roll Number..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="verify-search-input"
              aria-label="Certificate ID or Roll Number"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="verify-clear-btn"
                aria-label="Clear search"
                title="Clear"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}
            <button
              type="submit"
              className="btn-white verify-submit-btn"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify Credential \u2192'}
            </button>
          </form>
          <div className="verify-search-meta">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px rgba(34, 197, 94, 0.65)' }} />
              Search by Certificate ID or Roll Number
            </span>
            <span className="mono" style={{ fontSize: '0.7rem', letterSpacing: '0.04em' }}>
              OFFICIAL CODELABS REGISTRY
            </span>
          </div>
        </div>

        {/* State: Loading */}
        {loading && (
          <div className="verify-cert-panel" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
            <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid rgba(15, 20, 30, 0.1)', borderTopColor: 'var(--accent-red)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ marginTop: '1.25rem', color: 'var(--text-dark-muted)', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
              Querying cryptographically signed registry records...
            </p>
          </div>
        )}

        {/* Multiple Credentials Found for Roll Number */}
        {!loading && matchedCerts.length > 1 && certificate && (
          <div className="claude-card" style={{ padding: '0.95rem 1.15rem', marginBottom: '1.25rem' }}>
            <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
              FOUND {matchedCerts.length} CREDENTIALS FOR THIS ROLL NUMBER — SELECT ONE TO VIEW:
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {matchedCerts.map((m) => {
                const isSelected = m._id === certificate._id;
                return (
                  <button
                    key={m._id}
                    type="button"
                    onClick={() => setCertificate(m)}
                    style={{
                      padding: '0.45rem 0.75rem',
                      borderRadius: '6px',
                      border: isSelected ? '1px solid #fafafa' : '1px solid #3f3f46',
                      background: isSelected ? '#fafafa' : '#18181b',
                      color: isSelected ? '#09090b' : '#e4e4e7',
                      fontSize: '0.78rem',
                      fontWeight: isSelected ? 600 : 500,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    {m.eventOrDomain}{m.roleOrRank ? ` (${m.roleOrRank})` : ''} &bull; <span className="mono">{m.certificateId}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* State: Verified Certificate Found (Crimson Frost Verified Credential) */}
        {!loading && certificate && (
          <article className="verify-cert-panel">
            {/* Top Verification Status Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(15, 20, 30, 0.08)', paddingBottom: '1.15rem', marginBottom: '1.85rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span className="verify-badge-chip">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                  OFFICIALLY VERIFIED &amp; AUTHENTIC
                </span>
              </div>
              <span className="mono" style={{ color: '#475569', fontSize: '0.74rem', fontWeight: 600, letterSpacing: '0.04em' }}>
                ISSUED BY CODELABS CSE &bull; JMIT
              </span>
            </div>

            {/* Recipient Header with CodeLABS Seal */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', margin: '0.5rem 0 2rem' }}>
              <div className="verify-seal-badge" style={{ marginBottom: '1.1rem' }}>
                <img
                  src="/assets/logo.png"
                  alt="CodeLABS Seal"
                  style={{ width: '42px', height: '42px', objectFit: 'contain' }}
                />
              </div>
              <span className="mono" style={{ color: '#64748b', fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>
                THIS CREDENTIAL WAS PROUDLY CONFERRED UPON
              </span>
              <h2 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.2rem, 4.8vw, 3.05rem)',
                color: '#0f172a',
                margin: '0.45rem 0 0.55rem',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                lineHeight: 1.12
              }}>
                {certificate.studentName}
              </h2>
              {certificate.rollNumber && (
                <div className="mono" style={{
                  fontSize: '0.82rem',
                  color: '#b91c1c',
                  fontWeight: 600,
                  background: 'rgba(185, 28, 28, 0.08)',
                  border: '1px solid rgba(185, 28, 28, 0.2)',
                  padding: '0.26rem 0.8rem',
                  borderRadius: '999px'
                }}>
                  Roll No / ID: {certificate.rollNumber}
                </div>
              )}
            </div>

            {/* Credential Attributes Grid */}
            <div className="verify-attr-grid">
              <div className="verify-attr-item">
                <span className="mono" style={{ fontSize: '0.68rem', color: '#64748b', letterSpacing: '0.07em', display: 'block', fontWeight: 600 }}>EVENT / PROGRAM</span>
                <div style={{ color: '#0f172a', fontWeight: 600, fontSize: '1.02rem', marginTop: '0.32rem', lineHeight: 1.35 }}>
                  {certificate.eventOrDomain}
                </div>
              </div>

              <div className="verify-attr-item">
                <span className="mono" style={{ fontSize: '0.68rem', color: '#64748b', letterSpacing: '0.07em', display: 'block', fontWeight: 600 }}>RECOGNITION / ROLE</span>
                <div style={{ color: 'var(--accent-red)', fontWeight: 700, fontSize: '1.02rem', marginTop: '0.32rem', lineHeight: 1.35 }}>
                  {certificate.roleOrRank || 'Certificate of Completion'}
                </div>
              </div>

              {certificate.track && (
                <div className="verify-attr-item">
                  <span className="mono" style={{ fontSize: '0.68rem', color: '#64748b', letterSpacing: '0.07em', display: 'block', fontWeight: 600 }}>SPECIALIZATION / TRACK</span>
                  <div style={{ color: '#1e293b', fontWeight: 600, fontSize: '1.02rem', marginTop: '0.32rem', lineHeight: 1.35 }}>
                    {certificate.track}
                  </div>
                </div>
              )}

              <div className="verify-attr-item">
                <span className="mono" style={{ fontSize: '0.68rem', color: '#64748b', letterSpacing: '0.07em', display: 'block', fontWeight: 600 }}>ISSUE DATE</span>
                <div className="mono" style={{ color: '#334155', fontWeight: 600, fontSize: '0.94rem', marginTop: '0.34rem' }}>
                  {new Date(certificate.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            {/* Certificate ID & Action Bar */}
            <div className="verify-actions-footer">
              <div className="mono" style={{
                fontSize: '0.8rem',
                color: '#475569',
                background: '#f1f5f9',
                border: '1px solid rgba(15, 20, 30, 0.08)',
                padding: '0.38rem 0.72rem',
                borderRadius: '6px'
              }}>
                ID: <span style={{ color: '#0f172a', fontWeight: 700 }}>{certificate.certificateId}</span>
              </div>

              <div className="verify-actions-bar">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={handleDownloadPdf}
                  className="quiz-btn-dark verify-btn-primary"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  <span>{downloadingPdf ? 'Generating PDF...' : 'Download e-Copy (PDF)'}</span>
                </button>
                <a
                  href={getLinkedInAddUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="event-cal-btn verify-btn-action"
                  style={{ textDecoration: 'none' }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                  </svg>
                  <span>Add to LinkedIn</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowCertPreview((p) => !p)}
                  className="event-cal-btn verify-btn-action"
                >
                  <span>{showCertPreview ? 'Hide Preview' : 'Preview e-Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={copyVerifyLink}
                  className="event-cal-btn verify-btn-action"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>

            {/* Optional Responsive Visual Certificate Preview */}
            {showCertPreview && (
              <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(15, 20, 30, 0.08)' }}>
                <div style={{ borderRadius: '8px', border: '1px solid rgba(15, 20, 30, 0.14)', background: '#f8fafc', padding: '0.5rem' }}>
                  <CertificateSheet certificate={certificate} />
                </div>
              </div>
            )}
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
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', color: 'var(--text-dark)', fontWeight: 400, marginBottom: '0.5rem' }}>
              Credential Verification Unsuccessful
            </h3>
            <p style={{ color: '#3b4f68', fontSize: '0.88rem', maxWidth: '520px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
              {errorMsg} Please verify that the Certificate ID is typed accurately, including hyphens (e.g. <code>CL-2026-FSD-042</code>).
            </p>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-dark-muted)' }}>
              Need assistance? Reach out to the Executive Council at <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red)', fontWeight: 600 }}>codelabs@jmit.ac.in</a>.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
