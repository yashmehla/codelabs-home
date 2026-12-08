import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRichCenteredLine(ctx, segments, centerX, y) {
  let totalWidth = 0;
  for (const seg of segments) {
    ctx.font = seg.font;
    totalWidth += ctx.measureText(seg.text).width;
  }
  let cursorX = centerX - totalWidth / 2;
  ctx.textAlign = 'left';
  for (const seg of segments) {
    ctx.font = seg.font;
    ctx.fillStyle = seg.color || '#18181b';
    ctx.fillText(seg.text, cursorX, y);
    cursorX += ctx.measureText(seg.text).width;
  }
  ctx.textAlign = 'center';
}

/**
 * Render the 2000x1414 official CodeLABS certificate directly on an HTML5 Canvas.
 * Fast and reliable on iOS Safari, Android, and Desktop (no html2canvas hangs).
 */
export async function renderCertificateDataUrl(certificate) {
  const width = 2000;
  const height = 1414;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const isParticipation =
    String(certificate.certificateType || '').toLowerCase() === 'participation' ||
    (!certificate.certificateType && !/rank|winner|1st|2nd|3rd|first|second|third|excellence/i.test(String(certificate.roleOrRank || '')));

  const templateSrc = isParticipation
    ? '/assets/certificate-template-participation.png'
    : '/assets/certificate-template.png';

  const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateId)}`;

  const [bgImg, qrUrl] = await Promise.all([
    loadImage(templateSrc),
    QRCode.toDataURL(verifyUrl, {
      width: 260,
      margin: 1,
      color: { dark: '#09090b', light: '#ffffff' }
    })
  ]);

  ctx.drawImage(bgImg, 0, 0, width, height);

  const centerX = width / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Recipient Name (regular serif, larger and positioned slightly higher)
  ctx.fillStyle = '#09090b';
  let nameFontSize = 86;
  ctx.font = `400 ${nameFontSize}px Georgia, "Times New Roman", serif`;
  while (ctx.measureText(certificate.studentName || '').width > 1560 && nameFontSize > 52) {
    nameFontSize -= 4;
    ctx.font = `400 ${nameFontSize}px Georgia, "Times New Roman", serif`;
  }
  ctx.fillText(certificate.studentName || '', centerX, 528);

  // Achievement or Participation Line (cleanly above signatures at y~1045)
  const rawRole = String(certificate.roleOrRank || '').trim();
  const roleText = rawRole || (isParticipation ? '' : 'Certificate of Excellence');
  const eventName = String(certificate.eventOrDomain || '').trim();
  const trackName = String(certificate.track || '').trim();

  const regularFont = '400 34px Inter, "Helvetica Neue", Arial, sans-serif';
  const boldFont = '700 34px Inter, "Helvetica Neue", Arial, sans-serif';

  const richSegments = isParticipation
    ? roleText
      ? [
          { text: 'for actively participating as ', font: regularFont },
          { text: roleText, font: boldFont },
          { text: ' in ', font: regularFont },
          { text: eventName, font: boldFont }
        ]
      : [
          { text: 'for actively participating in ', font: regularFont },
          { text: eventName, font: boldFont }
        ]
    : [
        { text: 'for securing ', font: regularFont },
        { text: roleText, font: boldFont },
        { text: ' in ', font: regularFont },
        { text: eventName, font: boldFont }
      ];

  let segTotalWidth = 0;
  for (const s of richSegments) {
    ctx.font = s.font;
    segTotalWidth += ctx.measureText(s.text).width;
  }

  let nextY = 608;
  if (segTotalWidth <= 1580) {
    drawRichCenteredLine(ctx, richSegments, centerX, nextY);
    nextY += 50;
  } else {
    ctx.font = regularFont;
    ctx.fillStyle = '#18181b';
    const fullLine = isParticipation
      ? roleText
        ? `for actively participating as ${roleText} in ${eventName}`
        : `for actively participating in ${eventName}`
      : `for securing ${roleText} in ${eventName}`;
    const wrapped = wrapTextLines(ctx, fullLine, 1580);
    for (const line of wrapped.slice(0, 3)) {
      ctx.fillText(line, centerX, nextY);
      nextY += 45;
    }
    nextY += 8;
  }

  if (trackName) {
    drawRichCenteredLine(
      ctx,
      [
        { text: 'Track: ', font: '400 31px Inter, "Helvetica Neue", Arial, sans-serif' },
        { text: trackName, font: '600 31px Inter, "Helvetica Neue", Arial, sans-serif' }
      ],
      centerX,
      nextY
    );
    nextY += 46;
  }

  // Organizer, Issue Date & Department
  const formattedDate = certificate.issueDate
    ? new Date(certificate.issueDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  ctx.font = '400 31px Inter, "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = '#18181b';
  ctx.fillText(`organized by CodeLABS${formattedDate ? ` on ${formattedDate},` : ','}`, centerX, nextY);
  nextY += 43;
  ctx.fillText('CSE Department, JMIT, Radaur.', centerX, nextY);

  // Closing Motivational Line
  nextY += 54;
  ctx.font = '400 29px Inter, "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = '#27272a';
  ctx.fillText(
    'We hope that this experience strengthens your coding, logical reasoning, and problem-solving',
    centerX,
    nextY
  );
  ctx.fillText('abilities and inspires you to take on greater challenges.', centerX, nextY + 39);

  // Bottom-Right QR Replacement & Verification Metadata
  const qrImg = await loadImage(qrUrl);
  const hasRoll = Boolean(certificate.rollNumber && String(certificate.rollNumber).trim());
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1696, 1090, 240, hasRoll ? 266 : 244);
  ctx.drawImage(qrImg, 1726, 1100, 180, 180);

  ctx.fillStyle = '#09090b';
  ctx.font = '500 22px Inter, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Scan to verify', 1816, 1302);

  ctx.fillStyle = '#52525b';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(certificate.certificateId || '', 1816, 1326);

  if (hasRoll) {
    ctx.fillStyle = '#3f3f46';
    ctx.font = '500 16px Inter, "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(`Roll No: ${String(certificate.rollNumber).trim()}`, 1816, 1348);
  }

  return canvas.toDataURL('image/jpeg', 0.95);
}

/**
 * Responsive Certificate Preview Component backed by the exact same 2000x1414 Canvas output.
 */
export default function CertificateSheet({ certificate }) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!certificate) return undefined;
    setError('');
    renderCertificateDataUrl(certificate)
      .then((url) => {
        if (active) setPreviewUrl(url);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to render certificate.');
      });
    return () => {
      active = false;
    };
  }, [certificate]);

  if (error) {
    return (
      <div style={{ padding: '1.5rem', textAlign: 'center', color: '#dc2626', fontSize: '0.85rem' }}>
        {error}
      </div>
    );
  }

  if (!previewUrl) {
    return (
      <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
        Rendering certificate preview...
      </div>
    );
  }

  return (
    <img
      src={previewUrl}
      alt={`CodeLABS Certificate - ${certificate.studentName}`}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: '6px'
      }}
    />
  );
}
