import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/**
 * A4 Landscape (1123 x 794 px @ 96dpi) CodeLABS Certificate of Achievement
 * matching the official CodeLABS / JMIT certificate design.
 */
const CertificateSheet = React.forwardRef(function CertificateSheet({ certificate }, ref) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!certificate?.certificateId) return;
    const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateId)}`;
    QRCode.toDataURL(verifyUrl, {
      width: 260,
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
      {/* Background Layer: Rectangular Crimson Frame + Exact Geometric Corners */}
      <svg
        viewBox="0 0 1123 794"
        width="1123"
        height="794"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        {/* Crisp White Base */}
        <rect x="0" y="0" width="1123" height="794" fill="#ffffff" />

        {/* Solid Inner Crimson Border Frame */}
        <rect
          x="36"
          y="42"
          width="1051"
          height="710"
          fill="#ffffff"
          stroke="#99151b"
          strokeWidth="10"
        />

        {/* Subtle Light-Gray Mosaic Squares in Top-Left White Corner */}
        <rect x="42" y="48" width="54" height="48" fill="#f4f4f5" />
        <rect x="96" y="48" width="54" height="48" fill="#fafafa" />
        <rect x="42" y="96" width="54" height="48" fill="#f8f8f9" />
        <rect x="96" y="96" width="54" height="48" fill="#f3f3f5" />

        {/* Top-Left Geometric Triangles */}
        <polygon points="0,0 74,0 0,68" fill="#4f0a0e" />
        <polygon points="74,0 146,0 110,48 40,48" fill="#c9171e" />
        <polygon points="146,0 218,0 182,48 110,48" fill="#99151b" />
        <polygon points="218,0 284,0 245,42" fill="#d11919" />
        <polygon points="0,68 38,68 0,115" fill="#99151b" />
        <polygon points="0,115 38,115 0,165" fill="#c9171e" />
        <polygon points="0,185 32,185 0,224" fill="#b8151b" />
        <polygon points="0,248 30,248 0,282" fill="#d11919" />
        <polygon points="44,98 54,98 54,145 44,145" fill="#c9171e" />
        <polygon points="196,42 246,42 222,60 196,60" fill="#c9171e" />

        {/* Top-Right Diagonal Sweeps */}
        <polygon points="640,0 1123,0 1123,195" fill="#3d0609" />
        <polygon points="765,0 1123,0 1123,128 890,52" fill="#c9171e" />
        <polygon points="945,0 1123,0 1123,275 1060,152" fill="#6e0e13" />
        <polygon points="1045,148 1123,222 1123,372" fill="#4f0a0e" />
        {/* Clean white cutout inside top-right border */}
        <polygon points="620,47 1045,47 1082,118 1082,135 620,47" fill="#ffffff" opacity="0" />

        {/* Bottom-Left Diagonal Sweeps */}
        <polygon points="0,555 295,794 0,794" fill="#3d0609" />
        <polygon points="0,632 460,794 180,794 0,708" fill="#c9171e" />
        <polygon points="0,596 142,695 0,738" fill="#851016" />

        {/* Bottom-Right Geometric Mosaic (outside QR area) */}
        <polygon points="1090,498 1123,498 1123,530 1090,530" fill="#99151b" />
        <polygon points="1090,530 1123,500 1123,530" fill="#c9171e" />
        <polygon points="1080,558 1123,558 1123,602" fill="#b8151b" />
        <polygon points="1080,624 1123,624 1123,672" fill="#7c1016" />
        <polygon points="962,742 1030,742 995,794 930,794" fill="#c9171e" />
        <polygon points="862,794 935,794 900,750" fill="#c9171e" />
        <polygon points="1030,742 1123,742 1123,794 1030,794" fill="#590a0e" />
        <polygon points="1030,742 1090,742 1060,775" fill="#d11919" />
      </svg>

      {/* Top Center CL Hexagon Emblem sitting cleanly at top */}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 3
        }}
      >
        <img
          src="/assets/logo.png"
          alt="CodeLABS CL"
          crossOrigin="anonymous"
          style={{ width: '58px', height: '58px', objectFit: 'contain', display: 'block' }}
        />
      </div>

      {/* Main Content Layer */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          padding: '66px 76px 58px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box'
        }}
      >
        {/* Top Logos + Title Row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          {/* Top-Left: Mukand Logo */}
          <div style={{ width: '190px', paddingTop: '6px' }}>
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

          {/* Top-Center: Title */}
          <div style={{ textAlign: 'center', flex: 1, paddingTop: '14px' }}>
            <h1
              style={{
                fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
                fontWeight: 800,
                fontSize: '42px',
                lineHeight: 1.08,
                letterSpacing: '0.02em',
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

          {/* Top-Right: Official CodeLABS Barcode Asset (direct, no extra outer box) */}
          <div style={{ width: '190px', display: 'flex', justifyContent: 'flex-end', paddingTop: '4px' }}>
            <img
              src="/assets/logo-barcode.png"
              alt="CodeLABS"
              crossOrigin="anonymous"
              style={{ height: '58px', width: 'auto', objectFit: 'contain', display: 'block' }}
            />
          </div>
        </div>

        {/* Center Recipient & Achievement Text */}
        <div style={{ textAlign: 'center', padding: '0 24px', marginTop: '-10px' }}>
          <div style={{ fontSize: '18px', color: '#18181b', marginBottom: '8px', fontWeight: 400 }}>
            Awarded to:
          </div>

          <div
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: '46px',
              fontWeight: 400,
              color: '#09090b',
              lineHeight: 1.15,
              marginBottom: '10px'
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

          <p style={{ fontSize: '16px', lineHeight: 1.5, color: '#18181b', margin: '0 0 14px' }}>
            organized by CodeLABS{formattedDate ? ` on ${formattedDate},` : ','}
            <br />
            CSE Department, JMIT, Radaur.
          </p>

          <p style={{ fontSize: '15.5px', lineHeight: 1.45, color: '#18181b', margin: '0 auto', maxWidth: '800px' }}>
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
            gap: '20px'
          }}
        >
          {/* 3 Official Signatures */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '24px',
              flex: 1,
              maxWidth: '720px',
              textAlign: 'center',
              paddingLeft: '24px'
            }}
          >
            <div>
              <div style={{ fontSize: '15.5px', color: '#18181b', fontWeight: 400, marginBottom: '2px' }}>
                Club Faculty Mentor
              </div>
              <svg viewBox="0 0 180 56" width="136" height="42" style={{ margin: '0 auto', display: 'block' }} aria-hidden="true">
                <path d="M 32 18 L 28 38 M 40 16 L 29 28 L 40 36" fill="none" stroke="#18181b" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 46 28 C 50 22, 54 34, 58 26 C 62 20, 66 34, 70 28 C 76 24, 80 42, 74 44 C 70 44, 76 22, 92 14 C 102 10, 96 36, 90 36 C 86 36, 98 20, 118 24 C 128 26, 138 14, 148 12" fill="none" stroke="#18181b" strokeWidth="1.7" strokeLinecap="round" />
                <path d="M 96 34 L 138 24 M 106 38 L 146 28" fill="none" stroke="#18181b" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '15.5px', color: '#09090b', fontWeight: 400 }}>
                Er. Kamal Gupta
              </div>
            </div>

            <div>
              <div style={{ fontSize: '15.5px', color: '#18181b', fontWeight: 400, marginBottom: '2px' }}>
                HOD, C.S.E. Deptt.
              </div>
              <svg viewBox="0 0 180 56" width="136" height="42" style={{ margin: '0 auto', display: 'block' }} aria-hidden="true">
                <path d="M 56 16 C 42 20, 38 42, 54 40 C 66 38, 70 26, 60 28 C 68 34, 76 36, 84 30 C 90 26, 96 36, 102 28 C 108 20, 112 10, 116 14 C 118 18, 108 32, 118 30 C 128 28, 144 26, 152 34 C 142 40, 104 42, 74 48" fill="none" stroke="#52525b" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '15.5px', color: '#09090b', fontWeight: 400 }}>
                Dr. Gaurav Sharma
              </div>
            </div>

            <div>
              <div style={{ fontSize: '15.5px', color: '#18181b', fontWeight: 400, marginBottom: '2px' }}>
                The Director, JMIT
              </div>
              <svg viewBox="0 0 180 56" width="136" height="42" style={{ margin: '0 auto', display: 'block' }} aria-hidden="true">
                <path d="M 48 16 C 36 10, 32 34, 46 36 C 56 38, 54 20, 44 22 C 36 24, 34 40, 42 42 C 50 44, 58 26, 64 28 C 68 30, 72 34, 76 28 C 80 22, 84 34, 90 28 C 96 22, 100 32, 106 24 C 112 16, 118 14, 116 32 C 114 44, 122 22, 130 26 C 136 28, 142 14, 146 16 C 148 18, 142 36, 144 38" fill="none" stroke="#3f3f46" strokeWidth="1.35" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '15.5px', color: '#09090b', fontWeight: 400 }}>
                Dr. S. K. Garg
              </div>
            </div>
          </div>

          {/* Bottom-Right QR Verification Block */}
          <div style={{ textAlign: 'center', width: '122px', flexShrink: 0, paddingRight: '6px' }}>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Verify ${certificate.certificateId}`}
                style={{ width: '96px', height: '96px', display: 'block', margin: '0 auto', background: '#ffffff' }}
              />
            ) : (
              <div style={{ width: '96px', height: '96px', margin: '0 auto', background: '#f4f4f5' }} />
            )}
            <div style={{ fontSize: '12px', color: '#09090b', fontWeight: 500, marginTop: '3px' }}>
              Scan to verify
            </div>
            <div style={{ fontSize: '9px', fontFamily: "'JetBrains Mono', monospace", color: '#52525b', marginTop: '1px' }}>
              {certificate.certificateId}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CertificateSheet;
