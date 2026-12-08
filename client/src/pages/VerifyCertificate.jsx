import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { verifyCertificate } from '../services/api';
import { setPageSEO } from '../utils/seo';
import LabsLogoSvg from '../components/LabsLogoSvg';
import CertificateSheet from '../components/CertificateSheet';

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
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [showCertPreview, setShowCertPreview] = useState(false);
  const [previewScale, setPreviewScale] = useState(0.72);
  const certSheetRef = useRef(null);
  const previewWrapRef = useRef(null);

  useEffect(() => {
    if (!showCertPreview || !previewWrapRef.current) return undefined;
    const el = previewWrapRef.current;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) setPreviewScale(Math.min(1, w / 1000));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showCertPreview]);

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

  const getLinkedInAddUrl = () => {
    if (!certificate) return 'https://www.linkedin.com';
    const d = certificate.issueDate ? new Date(certificate.issueDate) : new Date();
    const issueYear = d.getFullYear();
    const issueMonth = d.getMonth() + 1;
    const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateId)}`;
    const certName = certificate.roleOrRank && !/^participant$/i.test(certificate.roleOrRank)
      ? `${certificate.eventOrDomain} — ${certificate.roleOrRank}`
      : certificate.eventOrDomain;
    const params = new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: certName,
      organizationName: 'CodeLABS JMIT',
      issueYear: String(issueYear),
      issueMonth: String(issueMonth),
      certUrl: verifyUrl,
      certId: certificate.certificateId
    });
    return `https://www.linkedin.com/profile/add?${params.toString()}`;
  };

  const handleDownloadPdf = async () => {
    if (!certificate || !certSheetRef.current || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const canvas = await html2canvas(certSheetRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
      const safeId = String(certificate.certificateId || 'CodeLABS').replace(/[^a-zA-Z0-9_-]/g, '_');
      pdf.save(`${safeId}_CodeLABS_Certificate.pdf`);
    } catch (err) {
      console.error('Failed to generate certificate PDF:', err);
      alert('Unable to generate PDF right now. Please try Print Receipt.');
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
            <input
              type="text"
              placeholder="Enter Certificate ID (e.g. CL-2026-FSD-042)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="verify-search-input"
            />
            <button
              type="submit"
              className="btn-white verify-submit-btn"
              disabled={loading}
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
            <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid rgba(15, 20, 30, 0.1)', borderTopColor: 'var(--accent-red)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ marginTop: '1.25rem', color: 'var(--text-dark-muted)', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
              Querying cryptographically signed registry records...
            </p>
          </div>
        )}

        {/* State: Verified Certificate Found (Crimson Frost Verified Credential) */}
        {!loading && certificate && (
          <article className="verify-cert-panel">
            {/* Top Verification Status Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(15, 20, 30, 0.08)', paddingBottom: '1.25rem', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span className="verify-badge-chip">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                  OFFICIALLY VERIFIED &amp; AUTHENTIC
                </span>
              </div>
              <span className="mono" style={{ color: 'var(--text-dark-muted)', fontSize: '0.75rem', fontWeight: 600 }}>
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
              <span style={{ color: 'var(--text-dark-muted)', fontSize: '0.78rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                THIS CREDENTIAL WAS PROUDLY CONFERRED UPON
              </span>
              <h2 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2rem, 4.5vw, 2.85rem)',
                color: 'var(--text-dark)',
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
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dark-muted)', display: 'block' }}>EVENT / PROGRAM</span>
                <div style={{ color: 'var(--text-dark)', fontWeight: 600, fontSize: '0.96rem', marginTop: '0.25rem' }}>
                  {certificate.eventOrDomain}
                </div>
              </div>

              <div>
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dark-muted)', display: 'block' }}>RECOGNITION / ROLE</span>
                <div style={{ color: 'var(--accent-red)', fontWeight: 700, fontSize: '0.96rem', marginTop: '0.25rem' }}>
                  {certificate.roleOrRank || 'Certificate of Completion'}
                </div>
              </div>

              {certificate.track && (
                <div>
                  <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dark-muted)', display: 'block' }}>SPECIALIZATION / TRACK</span>
                  <div style={{ color: 'var(--text-dark)', fontWeight: 500, fontSize: '0.96rem', marginTop: '0.25rem' }}>
                    {certificate.track}
                  </div>
                </div>
              )}

              <div>
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dark-muted)', display: 'block' }}>ISSUE DATE</span>
                <div className="mono" style={{ color: '#465468', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  {new Date(certificate.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            {/* Certificate ID & Action Bar */}
            <div className="verify-actions-footer">
              <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--text-dark-muted)' }}>
                ID: <span style={{ color: 'var(--text-dark)', fontWeight: 700 }}>{certificate.certificateId}</span>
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
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="event-cal-btn verify-btn-action"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9"></polyline>
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                    <rect x="6" y="14" width="12" height="8"></rect>
                  </svg>
                  <span>Print</span>
                </button>
              </div>
            </div>

            {/* Optional Responsive Visual Certificate Preview */}
            {showCertPreview && (
              <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(15, 20, 30, 0.08)' }}>
                <div style={{ borderRadius: '8px', border: '1px solid rgba(15, 20, 30, 0.14)', background: '#f8fafc', padding: '0.5rem' }}>
                  <div
                    ref={previewWrapRef}
                    style={{
                      width: '100%',
                      height: `${Math.round(707 * previewScale)}px`,
                      overflow: 'hidden',
                      position: 'relative'
                    }}
                  >
                    <div
                      style={{
                        transform: `scale(${previewScale})`,
                        transformOrigin: 'top left',
                        width: '1000px',
                        height: '707px'
                      }}
                    >
                      <CertificateSheet certificate={certificate} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Off-screen Full-Resolution 1000x707 Certificate for Crisp PDF Capture */}
            <div style={{ position: 'fixed', left: '-10000px', top: 0, pointerEvents: 'none', zIndex: -1 }} aria-hidden="true">
              <CertificateSheet ref={certSheetRef} certificate={certificate} />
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
