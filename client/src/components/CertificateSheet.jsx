import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/**
 * Exact A4 Landscape (1123 x 794 px @ 96dpi) CodeLABS Certificate of Achievement
 * matching the official CodeLABS / JMIT geometric crimson-maroon template.
 */
const CertificateSheet = React.forwardRef(function CertificateSheet({ certificate }, ref) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!certificate?.certificateId) return;
    const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateId)}`;
    QRCode.toDataURL(verifyUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#09090b', light: '#ffffff' }
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [certificate?.certificateId]);

  if (!certificate) return null;

  const formattedDate = certificate.issueDate
    ? new Date(certificate.issueDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  const roleText = certificate.roleOrRank || 'Participant';

  return (
    <div
      ref={ref}
      style={{
        width: '1123px',
        height: '794px',
        position: 'relative',
        backgroundColor: '#ffffff',
        color: '#09090b',
        overflow: 'hidden',
        fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
        boxSizing: 'border-box',
        userSelect: 'none'
      }}
    >
      {/* Exact Geometric Crimson / Maroon Corner Background + Inner Border Frame */}
      <svg
        viewBox="0 0 1123 794"
        width="1123"
        height="794"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        {/* Top-Left Geometric Mosaic */}
        <polygon points="0,0 135,0 0,135" fill="#5e0d12" />
        <polygon points="75,0 155,0 115,52" fill="#d11919" />
        <polygon points="155,0 245,0 205,52 115,52" fill="#9c141a" />
        <polygon points="245,0 320,0 245,65" fill="#d11919" opacity="0.92" />
        <polygon points="0,72 68,72 0,145" fill="#b8181f" />
        <polygon points="0,145 78,145 0,218" fill="#d11919" />
        <polygon points="0,235 45,235 0,280" fill="#c9181f" />
        <rect x="42" y="55" width="76" height="58" fill="#f5f5f5" opacity="0.65" />
        <rect x="118" y="55" width="70" height="58" fill="#fafafa" opacity="0.85" />
        <polygon points="155,55 215,55 185,95" fill="#d11919" />

        {/* Top-Right Sweeping Diagonal Wedges */}
        <polygon points="620,0 1123,0 1123,195" fill="#4f0a0e" />
        <polygon points="760,0 1123,0 1123,125 900,55" fill="#d11919" />
        <polygon points="940,0 1123,0 1123,290 1055,155" fill="#7c1016" />
        <polygon points="1035,140 1123,225 1123,375" fill="#540b0f" />

        {/* Bottom-Left Sweeping Diagonal Wedges */}
        <polygon points="0,555 295,794 0,794" fill="#4f0a0e" />
        <polygon points="0,635 465,794 185,794 0,710" fill="#d11919" />
        <polygon points="0,605 140,705 0,745" fill="#8c1218" />

        {/* Bottom-Right Geometric Mosaic */}
        <polygon points="855,794 1123,550 1123,794" fill="#5e0d12" opacity="0.12" />
        <polygon points="1075,525 1123,485 1123,535 1075,535" fill="#a8151c" />
        <polygon points="1055,575 1123,575 1123,635" fill="#b8181f" />
        <polygon points="960,695 1035,695 960,765" fill="#d11919" />
        <polygon points="960,765 1055,765 1015,794 900,794" fill="#a8151c" />
        <polygon points="860,794 960,794 920,745" fill="#d11919" />
        <polygon points="1035,695 1123,695 1123,794 1035,794" fill="#6b0d12" />
        <polygon points="1035,695 1123,695 1078,745" fill="#d11919" />

        {/* Crisp Inner Frame Border */}
        <path
          d="M 42 52 L 42 742 L 1068 742 L 1068 122 L 905 52 L 42 52 Z"
          fill="none"
          stroke="#9e161d"
          strokeWidth="12"
          strokeLinejoin="miter"
        />
        <rect
          x="52"
          y="60"
          width="1010"
          height="674"
          fill="#ffffff"
          opacity="0.96"
        />
      </svg>

      {/* Main Content Layer */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          padding: '68px 88px 66px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box'
        }}
      >
        {/* Top Logos Row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          {/* Top-Left: Mukand Brand */}
          <div style={{ width: '210px', paddingTop: '10px' }}>
            <svg viewBox="0 0 180 56" width="142" height="44" aria-label="Mukand">
              <path d="M 38 18 Q 74 -4 114 18" fill="none" stroke="#e11d48" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 42 20 Q 74 2 110 20" fill="none" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M 46 22 Q 74 7 106 22" fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" />
              <text
                x="4"
                y="45"
                fill="#1d4d8f"
                fontFamily="'Arial Narrow', 'Inter', sans-serif"
                fontWeight="800"
                fontSize="33"
                letterSpacing="-1"
              >
                Mukand
              </text>
            </svg>
          </div>

          {/* Top-Center: CL Hexagon Logo + Title */}
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>
              <img
                src="/assets/logo.png"
                alt="CodeLABS CL"
                crossOrigin="anonymous"
                style={{ width: '58px', height: '58px', objectFit: 'contain' }}
              />
            </div>
            <h1
              style={{
                fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
                fontWeight: 800,
                fontSize: '39px',
                lineHeight: 1.08,
                letterSpacing: '0.03em',
                color: '#09090b',
                margin: 0,
                textTransform: 'uppercase'
              }}
            >
              CERTIFICATE OF
              <br />
              ACHIEVEMENT
            </h1>
          </div>

          {/* Top-Right: CodeLABS Barcode Wordmark */}
          <div style={{ width: '210px', display: 'flex', justifyContent: 'flex-end', paddingTop: '8px' }}>
            <div
              style={{
                background: '#09090b',
                border: '2px solid #9e161d',
                padding: '6px 10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <img
                src="/assets/logo-barcode.png"
                alt="CodeLABS"
                crossOrigin="anonymous"
                style={{ height: '42px', width: 'auto', objectFit: 'contain', display: 'block' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>

        {/* Center Recipient & Body */}
        <div style={{ textAlign: 'center', marginTop: '-6px', padding: '0 24px' }}>
          <div style={{ fontSize: '18px', color: '#18181b', marginBottom: '8px', fontWeight: 400 }}>
            Awarded to:
          </div>

          <div
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: '46px',
              fontWeight: 500,
              color: '#09090b',
              lineHeight: 1.15,
              marginBottom: '12px'
            }}
          >
            {certificate.studentName}
          </div>

          {certificate.rollNumber && (
            <div style={{ fontSize: '14px', color: '#52525b', marginBottom: '10px', fontWeight: 500 }}>
              Roll No / ID: {certificate.rollNumber}
            </div>
          )}

          <p style={{ fontSize: '17px', lineHeight: 1.48, color: '#18181b', margin: '0 0 8px' }}>
            for securing <strong>{roleText}</strong> in <strong>{certificate.eventOrDomain}</strong>
            {certificate.track ? ` (${certificate.track})` : ''}
          </p>

          <p style={{ fontSize: '15.5px', lineHeight: 1.5, color: '#18181b', margin: '0 0 14px' }}>
            organized by CodeLABS{formattedDate ? ` on ${formattedDate},` : ','}
            <br />
            CSE Department, JMIT, Radaur.
          </p>

          <p style={{ fontSize: '15px', lineHeight: 1.45, color: '#27272a', margin: '0 auto', maxWidth: '780px' }}>
            We hope that this experience strengthens your coding, logical reasoning, and problem-solving
            <br />
            abilities and inspires you to take on greater challenges.
          </p>
        </div>

        {/* Bottom Signatures & Verification QR */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
            paddingTop: '8px'
          }}
        >
          {/* 3 Official Signatures */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '28px',
              flex: 1,
              maxWidth: '720px',
              textAlign: 'center'
            }}
          >
            <div>
              <div style={{ fontSize: '15px', color: '#18181b', fontWeight: 500, marginBottom: '4px' }}>
                Club Faculty Mentor
              </div>
              <svg viewBox="0 0 160 44" width="128" height="36" style={{ margin: '0 auto', display: 'block' }} aria-hidden="true">
                <path d="M 18 32 C 26 10, 32 34, 42 22 C 50 14, 54 36, 68 20 C 76 12, 82 30, 96 18 C 110 8, 128 24, 142 16" fill="none" stroke="#18181b" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M 35 28 L 122 14" fill="none" stroke="#18181b" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '15px', color: '#09090b', fontWeight: 500, marginTop: '2px' }}>
                Er. Kamal Gupta
              </div>
            </div>

            <div>
              <div style={{ fontSize: '15px', color: '#18181b', fontWeight: 500, marginBottom: '4px' }}>
                HOD, C.S.E. Deptt.
              </div>
              <svg viewBox="0 0 160 44" width="128" height="36" style={{ margin: '0 auto', display: 'block' }} aria-hidden="true">
                <path d="M 28 24 C 34 6, 48 12, 44 28 C 40 40, 62 18, 76 22 C 88 26, 98 12, 112 20 C 120 24, 128 16, 136 18" fill="none" stroke="#3f3f46" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '15px', color: '#09090b', fontWeight: 500, marginTop: '2px' }}>
                Dr. Gaurav Sharma
              </div>
            </div>

            <div>
              <div style={{ fontSize: '15px', color: '#18181b', fontWeight: 500, marginBottom: '4px' }}>
                The Director, JMIT
              </div>
              <svg viewBox="0 0 160 44" width="128" height="36" style={{ margin: '0 auto', display: 'block' }} aria-hidden="true">
                <path d="M 22 30 C 30 8, 42 8, 36 28 C 46 22, 60 16, 74 24 C 86 30, 96 14, 110 20 C 122 25, 132 10, 140 16" fill="none" stroke="#27272a" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '15px', color: '#09090b', fontWeight: 500, marginTop: '2px' }}>
                Dr. S. K. Garg
              </div>
            </div>
          </div>

          {/* Bottom-Right QR Verification Block */}
          <div style={{ textAlign: 'center', width: '126px', flexShrink: 0 }}>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Verify ${certificate.certificateId}`}
                style={{ width: '92px', height: '92px', display: 'block', margin: '0 auto', border: '2px solid #ffffff', background: '#ffffff' }}
              />
            ) : (
              <div style={{ width: '92px', height: '92px', margin: '0 auto', background: '#f4f4f5' }} />
            )}
            <div style={{ fontSize: '12px', color: '#09090b', fontWeight: 600, marginTop: '3px' }}>
              Scan to verify
            </div>
            <div style={{ fontSize: '9.5px', fontFamily: "'JetBrains Mono', monospace", color: '#52525b', marginTop: '1px' }}>
              {certificate.certificateId}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CertificateSheet;
