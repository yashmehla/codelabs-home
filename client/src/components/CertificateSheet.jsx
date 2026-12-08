import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/**
 * Official CodeLABS Certificate (1000 x 707 base = 2000 x 1414 aspect ratio).
 * Supports both Certificate of Achievement and Certificate of Participation templates,
 * overlaying dynamic recipient text and bottom-right verification QR code.
 */
const CertificateSheet = React.forwardRef(function CertificateSheet({ certificate }, ref) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!certificate?.certificateId) return;
    const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateId)}`;
    QRCode.toDataURL(verifyUrl, {
      width: 300,
      margin: 1,
      color: { dark: '#09090b', light: '#ffffff' }
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [certificate?.certificateId]);

  if (!certificate) return null;

  const isParticipation =
    String(certificate.certificateType || '').toLowerCase() === 'participation' ||
    (!certificate.certificateType && /^participant$/i.test(String(certificate.roleOrRank || '').trim()));

  const templateSrc = isParticipation
    ? '/assets/certificate-template-participation.png'
    : '/assets/certificate-template.png';

  const formattedDate = certificate.issueDate
    ? new Date(certificate.issueDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  const roleText = certificate.roleOrRank || (isParticipation ? 'Participant' : 'Certificate of Excellence');

  return (
    <div
      ref={ref}
      style={{
        width: '1000px',
        height: '707px',
        position: 'relative',
        backgroundColor: '#ffffff',
        color: '#09090b',
        overflow: 'hidden',
        fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
        boxSizing: 'border-box',
        userSelect: 'none'
      }}
    >
      {/* Official Template Image Background */}
      <img
        src={templateSrc}
        alt={isParticipation ? 'CodeLABS Certificate of Participation' : 'CodeLABS Certificate of Achievement'}
        crossOrigin="anonymous"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'fill',
          display: 'block',
          pointerEvents: 'none'
        }}
      />

      {/* Dynamic Text Overlay cleanly bounded above signatures */}
      <div
        style={{
          position: 'absolute',
          top: '31.5%',
          left: '9.5%',
          right: '9.5%',
          textAlign: 'center',
          zIndex: 2
        }}
      >
        <div
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: '40px',
            fontWeight: 600,
            color: '#09090b',
            lineHeight: 1.15,
            marginBottom: '10px',
            letterSpacing: '-0.01em'
          }}
        >
          {certificate.studentName}
        </div>

        <p style={{ fontSize: '14.2px', lineHeight: 1.44, color: '#18181b', margin: '0 0 7px' }}>
          {isParticipation ? (
            <>
              for actively participating in <strong>{certificate.eventOrDomain}</strong>
              {certificate.track ? ` (${certificate.track})` : ''}
            </>
          ) : (
            <>
              for securing <strong>{roleText}</strong> in <strong>{certificate.eventOrDomain}</strong>
              {certificate.track ? ` (${certificate.track})` : ''}
            </>
          )}
        </p>

        <p style={{ fontSize: '13.5px', lineHeight: 1.45, color: '#18181b', margin: '0 0 9px' }}>
          organized by CodeLABS{formattedDate ? ` on ${formattedDate},` : ','}
          <br />
          CSE Department, JMIT, Radaur.
        </p>

        <p style={{ fontSize: '13px', lineHeight: 1.42, color: '#27272a', margin: '0 auto', maxWidth: '720px' }}>
          We hope that this experience strengthens your coding, logical reasoning, and problem-solving
          <br />
          abilities and inspires you to take on greater challenges.
        </p>
      </div>

      {/* Bottom-Right QR Overlay replacing the template's placeholder QR */}
      <div
        style={{
          position: 'absolute',
          right: '4.4%',
          bottom: '7.4%',
          width: '102px',
          backgroundColor: '#ffffff',
          padding: '4px 4px 2px',
          textAlign: 'center',
          zIndex: 3
        }}
      >
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR Verify ${certificate.certificateId}`}
            style={{ width: '90px', height: '90px', display: 'block', margin: '0 auto' }}
          />
        ) : (
          <div style={{ width: '90px', height: '90px', margin: '0 auto', background: '#f4f4f5' }} />
        )}
        <div style={{ fontSize: '11.5px', color: '#09090b', fontWeight: 500, marginTop: '2px', lineHeight: 1.15 }}>
          Scan to verify
        </div>
        <div style={{ fontSize: '8.5px', fontFamily: "'JetBrains Mono', monospace", color: '#52525b', marginTop: '1px', lineHeight: 1.1 }}>
          {certificate.certificateId}
        </div>
      </div>
    </div>
  );
});

export default CertificateSheet;
