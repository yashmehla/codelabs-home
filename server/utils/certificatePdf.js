const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

const PAGE_WIDTH = 841.89;
const PAGE_HEIGHT = 595.28;
const SCALE = PAGE_WIDTH / 2000;

function loadTemplateBuffer(isParticipation, baseUrl) {
  const filename = isParticipation
    ? 'certificate-template-participation.png'
    : 'certificate-template.png';

  const candidates = [
    path.resolve(__dirname, '../../client/public/assets', filename),
    path.resolve(__dirname, '../../client/dist/assets', filename)
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return Promise.resolve(fs.readFileSync(filePath));
    }
  }

  const origin = baseUrl || process.env.PUBLIC_SITE_URL || 'https://thecodelabs.org';
  return fetch(`${origin}/assets/${filename}`).then(async (res) => {
    if (!res.ok) {
      throw new Error(`Unable to load certificate template (${res.status})`);
    }
    return Buffer.from(await res.arrayBuffer());
  });
}

function drawWrappedRichParagraphPdf(doc, segments, centerX, startY, maxWidth, lineHeight) {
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
          color: seg.color || '#18181b'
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
      doc.font(piece.font).fontSize(piece.size);
      w += doc.widthOfString(piece.text);
    }
    return w;
  };

  doc.font(segments[0]?.font || 'Helvetica').fontSize(segments[0]?.size || 13.8);
  const spaceWidth = doc.widthOfString(' ');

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

  let y = startY;
  for (const line of lines) {
    let cursorX = centerX - line.width / 2;
    line.clusters.forEach((cluster, idx) => {
      if (idx > 0) cursorX += spaceWidth;
      for (const piece of cluster) {
        doc.font(piece.font).fontSize(piece.size).fillColor(piece.color);
        doc.text(piece.text, cursorX, y - piece.size * 0.78, { lineBreak: false });
        cursorX += doc.widthOfString(piece.text);
      }
    });
    y += lineHeight;
  }

  return y;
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

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [PAGE_WIDTH, PAGE_HEIGHT],
      margin: 0,
      info: {
        Title: `${certificate.studentName || 'Certificate'} - ${certificate.certificateId || ''}`,
        Author: 'CodeLABS JMIT',
        Subject: certificate.eventOrDomain || 'CodeLABS Credential'
      }
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // 1. Background Template
    doc.image(bgBuffer, 0, 0, { width: PAGE_WIDTH, height: PAGE_HEIGHT });

    const centerX = PAGE_WIDTH / 2;

    // 2. Recipient Name
    let nameSize = 86 * SCALE;
    const studentName = String(certificate.studentName || '').trim();
    doc.font('Times-Roman').fontSize(nameSize);
    while (doc.widthOfString(studentName) > 1560 * SCALE && nameSize > 52 * SCALE) {
      nameSize -= 4 * SCALE;
      doc.fontSize(nameSize);
    }
    const nameWidth = doc.widthOfString(studentName);
    doc
      .fillColor('#09090b')
      .text(studentName, centerX - nameWidth / 2, 528 * SCALE - nameSize * 0.78, {
        lineBreak: false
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
    const regFont = 'Helvetica';
    const boldFont = 'Helvetica-Bold';

    const segments = [];
    if (rawRoll) {
      segments.push(
        { text: 'bearing Roll No. ', font: regFont, size: bodySize },
        { text: rawRoll, font: boldFont, size: bodySize },
        { text: ', ', font: regFont, size: bodySize }
      );
    }

    if (isParticipation) {
      if (roleText) {
        segments.push(
          { text: 'for actively participating as ', font: regFont, size: bodySize },
          { text: roleText, font: boldFont, size: bodySize },
          { text: ' in ', font: regFont, size: bodySize },
          { text: eventName, font: boldFont, size: bodySize }
        );
      } else {
        segments.push(
          { text: 'for actively participating in ', font: regFont, size: bodySize },
          { text: eventName, font: boldFont, size: bodySize }
        );
      }
    } else {
      segments.push(
        { text: 'for securing ', font: regFont, size: bodySize },
        { text: roleText, font: boldFont, size: bodySize },
        { text: ' in ', font: regFont, size: bodySize },
        { text: eventName, font: boldFont, size: bodySize }
      );
    }

    if (trackName) {
      segments.push(
        { text: ' under the ', font: regFont, size: bodySize },
        { text: trackName, font: boldFont, size: bodySize },
        { text: ' track', font: regFont, size: bodySize }
      );
    }

    segments.push(
      { text: ', organized by ', font: regFont, size: bodySize },
      { text: 'CodeLABS', font: boldFont, size: bodySize },
      { text: ', CSE Department, JMIT, Radaur', font: regFont, size: bodySize }
    );

    if (formattedDate) {
      segments.push(
        { text: ' on ', font: regFont, size: bodySize },
        { text: formattedDate, font: boldFont, size: bodySize }
      );
    }
    segments.push({ text: '.', font: regFont, size: bodySize });

    let nextY = drawWrappedRichParagraphPdf(
      doc,
      segments,
      centerX,
      616 * SCALE,
      1520 * SCALE,
      48 * SCALE
    );

    // 4. Closing Motivational Lines
    nextY += 28 * SCALE;
    const closingSize = 29 * SCALE;
    const line1 =
      'We hope that this experience strengthens your coding, logical reasoning, and problem-solving';
    const line2 = 'abilities and inspires you to take on greater challenges.';
    doc.font('Helvetica').fontSize(closingSize).fillColor('#27272a');
    doc.text(line1, centerX - doc.widthOfString(line1) / 2, nextY - closingSize * 0.78, {
      lineBreak: false
    });
    doc.text(
      line2,
      centerX - doc.widthOfString(line2) / 2,
      nextY + 40 * SCALE - closingSize * 0.78,
      { lineBreak: false }
    );

    // 5. Bottom-Right QR Replacement
    doc.rect(1710 * SCALE, 1094 * SCALE, 212 * SCALE, 240 * SCALE).fill('#ffffff');
    doc.image(qrBuffer, 1726 * SCALE, 1100 * SCALE, {
      width: 180 * SCALE,
      height: 180 * SCALE
    });

    const scanSize = 22 * SCALE;
    const scanText = 'Scan to verify';
    doc.font('Helvetica-Bold').fontSize(scanSize).fillColor('#09090b');
    doc.text(
      scanText,
      1816 * SCALE - doc.widthOfString(scanText) / 2,
      1302 * SCALE - scanSize * 0.78,
      { lineBreak: false }
    );

    const idSize = 16 * SCALE;
    const certIdStr = String(certificate.certificateId || '');
    doc.font('Courier-Bold').fontSize(idSize).fillColor('#52525b');
    doc.text(
      certIdStr,
      1816 * SCALE - doc.widthOfString(certIdStr) / 2,
      1326 * SCALE - idSize * 0.78,
      { lineBreak: false }
    );

    doc.end();
  });
}

module.exports = { generateCertificatePdfBuffer };
