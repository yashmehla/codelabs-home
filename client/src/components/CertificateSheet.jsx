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

function drawWrappedRichParagraph(ctx, segments, centerX, startY, maxWidth, lineHeight) {
  const clusters = [];
  let currentCluster = [];

  for (const seg of segments) {
    const parts = String(seg.text || '').split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        if (currentCluster.length > 0) {
          clusters.push(currentCluster);
          currentCluster = [];
        }
        clusters.push(null); // space separator
      } else {
        currentCluster.push({ text: part, font: seg.font, color: seg.color || '#18181b' });
      }
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  // Collapse duplicate spaces and trim leading/trailing spaces
  const tokens = [];
  for (const c of clusters) {
    if (c === null) {
      if (tokens.length > 0 && tokens[tokens.length - 1] !== null) {
        tokens.push(null);
      }
    } else {
      tokens.push(c);
    }
  }
  if (tokens.length > 0 && tokens[tokens.length - 1] === null) {
    tokens.pop();
  }

  const measureCluster = (cluster) => {
    let w = 0;
    for (const piece of cluster) {
      ctx.font = piece.font;
      w += ctx.measureText(piece.text).width;
    }
    return w;
  };

  ctx.font = segments[0]?.font || '400 32px Inter, sans-serif';
  const spaceWidth = ctx.measureText(' ').width;

  const lines = [];
  let lineClusters = [];
  let lineWidth = 0;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === null) continue;
    const w = measureCluster(tok);
    const needed = lineClusters.length > 0 ? spaceWidth + w : w;
    if (lineClusters.length > 0 && lineWidth + needed > maxWidth) {
      lines.push({ clusters: lineClusters, width: lineWidth });
      lineClusters = [tok];
      lineWidth = w;
    } else {
      lineClusters.push(tok);
      lineWidth += needed;
    }
  }
  if (lineClusters.length > 0) {
    lines.push({ clusters: lineClusters, width: lineWidth });
  }

  let y = startY;
  ctx.textAlign = 'left';
  for (const line of lines) {
    let cursorX = centerX - line.width / 2;
    line.clusters.forEach((cluster, idx) => {
      if (idx > 0) cursorX += spaceWidth;
      for (const piece of cluster) {
        ctx.font = piece.font;
        ctx.fillStyle = piece.color;
        ctx.fillText(piece.text, cursorX, y);
        cursorX += ctx.measureText(piece.text).width;
      }
    });
    y += lineHeight;
  }
  ctx.textAlign = 'center';
  return y;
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

  // Flowing Body Paragraph (Roll No, Role/Rank, Event, Track, Organizer, Date)
  const rawRoll = String(certificate.rollNumber || '').trim();
  const rawRole = String(certificate.roleOrRank || '').trim();
  const roleText = rawRole || (isParticipation ? '' : 'Certificate of Excellence');
  const eventName = String(certificate.eventOrDomain || '').trim();
  const trackName = String(certificate.track || '').trim();
  const formattedDate = certificate.issueDate
    ? new Date(certificate.issueDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  const regularFont = '400 33px Inter, "Helvetica Neue", Arial, sans-serif';
  const boldFont = '700 33px Inter, "Helvetica Neue", Arial, sans-serif';

  const paragraphSegments = [];
  if (rawRoll) {
    paragraphSegments.push(
      { text: 'bearing Roll No. ', font: regularFont },
      { text: rawRoll, font: boldFont },
      { text: ', ', font: regularFont }
    );
  }

  if (isParticipation) {
    if (roleText) {
      paragraphSegments.push(
        { text: 'for actively participating as ', font: regularFont },
        { text: roleText, font: boldFont },
        { text: ' in ', font: regularFont },
        { text: eventName, font: boldFont }
      );
    } else {
      paragraphSegments.push(
        { text: 'for actively participating in ', font: regularFont },
        { text: eventName, font: boldFont }
      );
    }
  } else {
    paragraphSegments.push(
      { text: 'for securing ', font: regularFont },
      { text: roleText, font: boldFont },
      { text: ' in ', font: regularFont },
      { text: eventName, font: boldFont }
    );
  }

  if (trackName) {
    paragraphSegments.push(
      { text: ' under the ', font: regularFont },
      { text: trackName, font: boldFont },
      { text: ' track', font: regularFont }
    );
  }

  paragraphSegments.push(
    { text: ', organized by ', font: regularFont },
    { text: 'CodeLABS', font: boldFont },
    { text: ', CSE Department, JMIT, Radaur', font: regularFont }
  );

  if (formattedDate) {
    paragraphSegments.push(
      { text: ' on ', font: regularFont },
      { text: formattedDate, font: boldFont }
    );
  }
  paragraphSegments.push({ text: '.', font: regularFont });

  let nextY = drawWrappedRichParagraph(ctx, paragraphSegments, centerX, 616, 1520, 48);

  // Closing Motivational Line
  nextY += 28;
  ctx.font = '400 29px Inter, "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = '#27272a';
  ctx.fillText(
    'We hope that this experience strengthens your coding, logical reasoning, and problem-solving',
    centerX,
    nextY
  );
  ctx.fillText('abilities and inspires you to take on greater challenges.', centerX, nextY + 40);

  // Bottom-Right QR Replacement
  const qrImg = await loadImage(qrUrl);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1710, 1094, 212, 240);
  ctx.drawImage(qrImg, 1726, 1100, 180, 180);

  ctx.fillStyle = '#09090b';
  ctx.font = '500 22px Inter, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Scan to verify', 1816, 1302);

  ctx.fillStyle = '#52525b';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(certificate.certificateId || '', 1816, 1326);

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
