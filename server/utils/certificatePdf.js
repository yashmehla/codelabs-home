const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const QRCode = require('qrcode');

const PAGE_WIDTH = 841.89;
const PAGE_HEIGHT = 595.28;
const SCALE = PAGE_WIDTH / 2000;

const ACHIEVEMENT_TEMPLATE = path.join(__dirname, '../../client/public/assets/certificate-template.png');
const PARTICIPATION_TEMPLATE = path.join(
  __dirname,
  '../../client/public/assets/certificate-template-participation.png'
);

async function loadTemplateBuffer(isParticipation, baseUrl) {
  const localPath = isParticipation ? PARTICIPATION_TEMPLATE : ACHIEVEMENT_TEMPLATE;
  if (fs.existsSync(localPath)) {
    return fs.readFileSync(localPath);
  }

  const filename = isParticipation
    ? 'certificate-template-participation.png'
    : 'certificate-template.png';
  const origin = (baseUrl || process.env.PUBLIC_SITE_URL || 'https://thecodelabs.org').replace(/\/$/, '');
  const res = await fetch(`${origin}/assets/${filename}`);
  if (!res.ok) {
    throw new Error(`Unable to load certificate template (${res.status})`);
  }
  return Buffer.from(await res.arrayBuffer());
}

function drawWrappedRichParagraphPdfLib(page, segments, centerX, startBaselineY, maxWidth, lineHeight) {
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
        clusters.push(null);
      } else {
        currentCluster.push({
          text: part,
          font: seg.font,
          size: seg.size,
          color: seg.color || rgb(0.094, 0.094, 0.106)
        });
      }
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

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
      w += piece.font.widthOfTextAtSize(piece.text, piece.size);
    }
    return w;
  };

  const spaceWidth = segments[0].font.widthOfTextAtSize(' ', segments[0].size);
  const lines = [];
  let lineClusters = [];
  let lineWidth = 0;

  for (const tok of tokens) {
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

  let canvasY = startBaselineY;
  for (const line of lines) {
    let cursorX = centerX - line.width / 2;
    const pdfY = PAGE_HEIGHT - canvasY * SCALE;
    line.clusters.forEach((cluster, idx) => {
      if (idx > 0) cursorX += spaceWidth;
      for (const piece of cluster) {
        page.drawText(piece.text, {
          x: cursorX,
          y: pdfY,
          size: piece.size,
          font: piece.font,
          color: piece.color
        });
        cursorX += piece.font.widthOfTextAtSize(piece.text, piece.size);
      }
    });
    canvasY += lineHeight / SCALE;
  }

  return canvasY;
}

async function generateCertificatePdfBuffer(certificate, baseUrl) {
  const isParticipation =
    String(certificate.certificateType || '').toLowerCase() === 'participation' ||
    (!certificate.certificateType &&
      !/rank|winner|1st|2nd|3rd|first|second|third|excellence/i.test(
        String(certificate.roleOrRank || '')
      ));

  const siteOrigin = (baseUrl || process.env.PUBLIC_SITE_URL || 'https://thecodelabs.org').replace(/\/$/, '');
  const verifyUrl = `${siteOrigin}/verify/${encodeURIComponent(certificate.certificateId)}`;

  const [bgBuffer, qrBuffer] = await Promise.all([
    loadTemplateBuffer(isParticipation, siteOrigin),
    QRCode.toBuffer(verifyUrl, {
      width: 260,
      margin: 1,
      color: { dark: '#09090b', light: '#ffffff' }
    })
  ]);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${certificate.studentName || 'Certificate'} - ${certificate.certificateId || ''}`);
  pdfDoc.setAuthor('CodeLABS JMIT');
  pdfDoc.setSubject(certificate.eventOrDomain || 'CodeLABS Credential');

  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  const [timesFont, helveticaFont, helveticaBoldFont, courierBoldFont, bgImage, qrImage] =
    await Promise.all([
      pdfDoc.embedFont(StandardFonts.TimesRoman),
      pdfDoc.embedFont(StandardFonts.Helvetica),
      pdfDoc.embedFont(StandardFonts.HelveticaBold),
      pdfDoc.embedFont(StandardFonts.CourierBold),
      pdfDoc.embedPng(bgBuffer),
      pdfDoc.embedPng(qrBuffer)
    ]);

  // 1. Background Template
  page.drawImage(bgImage, { x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT });

  const centerX = PAGE_WIDTH / 2;
  const darkInk = rgb(0.035, 0.035, 0.043);
  const bodyInk = rgb(0.094, 0.094, 0.106);
  const mutedInk = rgb(0.153, 0.153, 0.165);
  const idInk = rgb(0.322, 0.322, 0.357);

  // 2. Recipient Name
  let nameSize = 86 * SCALE;
  const studentName = String(certificate.studentName || '').trim();
  while (timesFont.widthOfTextAtSize(studentName, nameSize) > 1560 * SCALE && nameSize > 52 * SCALE) {
    nameSize -= 4 * SCALE;
  }
  const nameWidth = timesFont.widthOfTextAtSize(studentName, nameSize);
  page.drawText(studentName, {
    x: centerX - nameWidth / 2,
    y: PAGE_HEIGHT - 528 * SCALE,
    size: nameSize,
    font: timesFont,
    color: darkInk
  });

  // 3. Flowing Body Paragraph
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

  const bodySize = 33 * SCALE;
  const segments = [];
  if (rawRoll) {
    segments.push(
      { text: 'bearing Roll No. ', font: helveticaFont, size: bodySize, color: bodyInk },
      { text: rawRoll, font: helveticaBoldFont, size: bodySize, color: bodyInk },
      { text: ', ', font: helveticaFont, size: bodySize, color: bodyInk }
    );
  }

  if (isParticipation) {
    if (roleText) {
      segments.push(
        { text: 'for actively participating as ', font: helveticaFont, size: bodySize, color: bodyInk },
        { text: roleText, font: helveticaBoldFont, size: bodySize, color: bodyInk },
        { text: ' in ', font: helveticaFont, size: bodySize, color: bodyInk },
        { text: eventName, font: helveticaBoldFont, size: bodySize, color: bodyInk }
      );
    } else {
      segments.push(
        { text: 'for actively participating in ', font: helveticaFont, size: bodySize, color: bodyInk },
        { text: eventName, font: helveticaBoldFont, size: bodySize, color: bodyInk }
      );
    }
  } else {
    segments.push(
      { text: 'for securing ', font: helveticaFont, size: bodySize, color: bodyInk },
      { text: roleText, font: helveticaBoldFont, size: bodySize, color: bodyInk },
      { text: ' in ', font: helveticaFont, size: bodySize, color: bodyInk },
      { text: eventName, font: helveticaBoldFont, size: bodySize, color: bodyInk }
    );
  }

  if (trackName) {
    segments.push(
      { text: ' under the ', font: helveticaFont, size: bodySize, color: bodyInk },
      { text: trackName, font: helveticaBoldFont, size: bodySize, color: bodyInk },
      { text: ' track', font: helveticaFont, size: bodySize, color: bodyInk }
    );
  }

  segments.push(
    { text: ', organized by ', font: helveticaFont, size: bodySize, color: bodyInk },
    { text: 'CodeLABS', font: helveticaBoldFont, size: bodySize, color: bodyInk },
    { text: ', CSE Department, JMIT, Radaur', font: helveticaFont, size: bodySize, color: bodyInk }
  );

  if (formattedDate) {
    segments.push(
      { text: ' on ', font: helveticaFont, size: bodySize, color: bodyInk },
      { text: formattedDate, font: helveticaBoldFont, size: bodySize, color: bodyInk }
    );
  }
  segments.push({ text: '.', font: helveticaFont, size: bodySize, color: bodyInk });

  let nextCanvasY = drawWrappedRichParagraphPdfLib(
    page,
    segments,
    centerX,
    616,
    1520 * SCALE,
    48 * SCALE
  );

  // 4. Closing Motivational Lines
  nextCanvasY += 28;
  const closingSize = 29 * SCALE;
  const line1 =
    'We hope that this experience strengthens your coding, logical reasoning, and problem-solving';
  const line2 = 'abilities and inspires you to take on greater challenges.';
  page.drawText(line1, {
    x: centerX - helveticaFont.widthOfTextAtSize(line1, closingSize) / 2,
    y: PAGE_HEIGHT - nextCanvasY * SCALE,
    size: closingSize,
    font: helveticaFont,
    color: mutedInk
  });
  page.drawText(line2, {
    x: centerX - helveticaFont.widthOfTextAtSize(line2, closingSize) / 2,
    y: PAGE_HEIGHT - (nextCanvasY + 40) * SCALE,
    size: closingSize,
    font: helveticaFont,
    color: mutedInk
  });

  // 5. Bottom-Right QR Replacement
  page.drawRectangle({
    x: 1710 * SCALE,
    y: PAGE_HEIGHT - (1094 + 240) * SCALE,
    width: 212 * SCALE,
    height: 240 * SCALE,
    color: rgb(1, 1, 1)
  });
  page.drawImage(qrImage, {
    x: 1726 * SCALE,
    y: PAGE_HEIGHT - (1100 + 180) * SCALE,
    width: 180 * SCALE,
    height: 180 * SCALE
  });

  const scanSize = 22 * SCALE;
  const scanText = 'Scan to verify';
  page.drawText(scanText, {
    x: 1816 * SCALE - helveticaBoldFont.widthOfTextAtSize(scanText, scanSize) / 2,
    y: PAGE_HEIGHT - 1302 * SCALE,
    size: scanSize,
    font: helveticaBoldFont,
    color: darkInk
  });

  const idSize = 16 * SCALE;
  const certIdStr = String(certificate.certificateId || '');
  page.drawText(certIdStr, {
    x: 1816 * SCALE - courierBoldFont.widthOfTextAtSize(certIdStr, idSize) / 2,
    y: PAGE_HEIGHT - 1326 * SCALE,
    size: idSize,
    font: courierBoldFont,
    color: idInk
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

module.exports = { generateCertificatePdfBuffer };
