const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');
const QRCode = require('qrcode');

const { getTrustedSiteOrigin } = require('./security');

const PAGE_WIDTH = 841.89;
const PAGE_HEIGHT = 595.28;
const SCALE = PAGE_WIDTH / 2000;
const FONTS_DIR = path.join(__dirname, '../fonts');

const fontBufferCache = new Map();
const templateBufferCache = new Map();

async function embedFontOrFallback(pdfDoc, filename, fallbackStandardFont) {
  let buf = fontBufferCache.get(filename);
  if (buf === undefined) {
    const fontPath = path.join(FONTS_DIR, filename);
    buf = fs.existsSync(fontPath) ? fs.readFileSync(fontPath) : null;
    fontBufferCache.set(filename, buf);
  }
  if (buf) {
    try {
      return await pdfDoc.embedFont(buf);
    } catch {
      // Fall back to standard PDF font if custom font fails to parse
    }
  }
  return pdfDoc.embedFont(fallbackStandardFont);
}

const ACHIEVEMENT_TEMPLATE = path.join(__dirname, '../../client/public/assets/certificate-template.png');
const PARTICIPATION_TEMPLATE = path.join(
  __dirname,
  '../../client/public/assets/certificate-template-participation.png'
);

async function loadTemplateBuffer(isParticipation) {
  const key = isParticipation ? 'participation' : 'achievement';
  if (templateBufferCache.has(key)) {
    return templateBufferCache.get(key);
  }
  const localPath = isParticipation ? PARTICIPATION_TEMPLATE : ACHIEVEMENT_TEMPLATE;
  if (fs.existsSync(localPath)) {
    const buf = fs.readFileSync(localPath);
    templateBufferCache.set(key, buf);
    return buf;
  }

  const filename = isParticipation
    ? 'certificate-template-participation.png'
    : 'certificate-template.png';
  const origin = getTrustedSiteOrigin();
  const res = await fetch(`${origin}/assets/${filename}`);
  if (!res.ok) {
    throw new Error(`Unable to load certificate template (${res.status})`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  templateBufferCache.set(key, buf);
  return buf;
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

async function generateCertificatePdfBuffer(certificate) {
  const isParticipation =
    String(certificate.certificateType || 'participation').toLowerCase() === 'participation';

  const siteOrigin = getTrustedSiteOrigin();
  const verifyUrl = `${siteOrigin}/verify/${encodeURIComponent(certificate.certificateId)}`;

  const [bgBuffer, qrBuffer] = await Promise.all([
    loadTemplateBuffer(isParticipation),
    QRCode.toBuffer(verifyUrl, {
      width: 260,
      margin: 1,
      color: { dark: '#09090b', light: '#ffffff' }
    })
  ]);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  pdfDoc.setTitle(`${certificate.studentName || 'Certificate'} - ${certificate.certificateId || ''}`);
  pdfDoc.setAuthor('CodeLABS JMIT');
  pdfDoc.setSubject(certificate.eventOrDomain || 'CodeLABS Credential');

  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  const [serifFont, sansFont, sansBoldFont, monoFont, bgImage, qrImage] =
    await Promise.all([
      embedFontOrFallback(pdfDoc, 'Gelasio-Regular.ttf', StandardFonts.TimesRoman),
      embedFontOrFallback(pdfDoc, 'Inter-Regular.ttf', StandardFonts.Helvetica),
      embedFontOrFallback(pdfDoc, 'Inter-Bold.ttf', StandardFonts.HelveticaBold),
      embedFontOrFallback(pdfDoc, 'JetBrainsMono-Medium.ttf', StandardFonts.CourierBold),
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
  while (serifFont.widthOfTextAtSize(studentName, nameSize) > 1560 * SCALE && nameSize > 52 * SCALE) {
    nameSize -= 4 * SCALE;
  }
  const nameWidth = serifFont.widthOfTextAtSize(studentName, nameSize);
  page.drawText(studentName, {
    x: centerX - nameWidth / 2,
    y: PAGE_HEIGHT - 528 * SCALE,
    size: nameSize,
    font: serifFont,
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
      { text: 'bearing Roll No. ', font: sansFont, size: bodySize, color: bodyInk },
      { text: rawRoll, font: sansBoldFont, size: bodySize, color: bodyInk },
      { text: ', ', font: sansFont, size: bodySize, color: bodyInk }
    );
  }

  if (isParticipation) {
    if (roleText) {
      segments.push(
        { text: 'for actively participating as ', font: sansFont, size: bodySize, color: bodyInk },
        { text: roleText, font: sansBoldFont, size: bodySize, color: bodyInk },
        { text: ' in ', font: sansFont, size: bodySize, color: bodyInk },
        { text: eventName, font: sansBoldFont, size: bodySize, color: bodyInk }
      );
    } else {
      segments.push(
        { text: 'for actively participating in ', font: sansFont, size: bodySize, color: bodyInk },
        { text: eventName, font: sansBoldFont, size: bodySize, color: bodyInk }
      );
    }
  } else {
    segments.push(
      { text: 'for securing ', font: sansFont, size: bodySize, color: bodyInk },
      { text: roleText, font: sansBoldFont, size: bodySize, color: bodyInk },
      { text: ' in ', font: sansFont, size: bodySize, color: bodyInk },
      { text: eventName, font: sansBoldFont, size: bodySize, color: bodyInk }
    );
  }

  if (trackName) {
    segments.push(
      { text: ' under the ', font: sansFont, size: bodySize, color: bodyInk },
      { text: trackName, font: sansBoldFont, size: bodySize, color: bodyInk },
      { text: ' track', font: sansFont, size: bodySize, color: bodyInk }
    );
  }

  segments.push(
    { text: ', organized by ', font: sansFont, size: bodySize, color: bodyInk },
    { text: 'CodeLABS', font: sansBoldFont, size: bodySize, color: bodyInk },
    { text: ', CSE Department, JMIT, Radaur', font: sansFont, size: bodySize, color: bodyInk }
  );

  if (formattedDate) {
    segments.push(
      { text: ' on ', font: sansFont, size: bodySize, color: bodyInk },
      { text: formattedDate, font: sansBoldFont, size: bodySize, color: bodyInk }
    );
  }
  segments.push({ text: '.', font: sansFont, size: bodySize, color: bodyInk });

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
    x: centerX - sansFont.widthOfTextAtSize(line1, closingSize) / 2,
    y: PAGE_HEIGHT - nextCanvasY * SCALE,
    size: closingSize,
    font: sansFont,
    color: mutedInk
  });
  page.drawText(line2, {
    x: centerX - sansFont.widthOfTextAtSize(line2, closingSize) / 2,
    y: PAGE_HEIGHT - (nextCanvasY + 40) * SCALE,
    size: closingSize,
    font: sansFont,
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
    x: 1816 * SCALE - sansBoldFont.widthOfTextAtSize(scanText, scanSize) / 2,
    y: PAGE_HEIGHT - 1302 * SCALE,
    size: scanSize,
    font: sansBoldFont,
    color: darkInk
  });

  const idSize = 16 * SCALE;
  const certIdStr = String(certificate.certificateId || '');
  page.drawText(certIdStr, {
    x: 1816 * SCALE - monoFont.widthOfTextAtSize(certIdStr, idSize) / 2,
    y: PAGE_HEIGHT - 1326 * SCALE,
    size: idSize,
    font: monoFont,
    color: idInk
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

module.exports = { generateCertificatePdfBuffer };
