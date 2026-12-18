const { generateCertificatePdfBuffer } = require('./certificatePdf');

function deriveJmitEmail(studentName, rollNumber) {
  const firstName = String(studentName || '')
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const roll = String(rollNumber || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (!firstName || !roll) return null;
  return `${firstName}${roll}@jmit.ac.in`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildCertificateEmailHtml({
  emailTitle,
  subject,
  bodyText,
  verifyUrl,
  regards = 'Warm regards,'
}) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${escapeHtml(emailTitle)} - CodeLABS</title>

  <!--[if !mso]><!-->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap" rel="stylesheet">
  <!--<![endif]-->

  <style>
    :root {
      color-scheme: light only;
      supported-color-schemes: light only;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      height: 100% !important;
      width: 100% !important;
      background-color: #141413 !important;
      background-image: linear-gradient(#141413, #141413) !important;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      -ms-text-size-adjust: 100%;
      -webkit-text-size-adjust: 100%;
    }
    div[style*="margin: 16px 0"] { margin: 0 !important; }
    table, td { mso-table-lspace: 0pt !important; mso-table-rspace: 0pt !important; }
    table { border-spacing: 0 !important; border-collapse: collapse !important; table-layout: fixed !important; margin: 0 auto !important; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    a { color: #D6454E; text-decoration: none; }
    a:hover { text-decoration: underline !important; }
    @media screen and (max-width: 600px) {
      .email-container { width: 100% !important; max-width: 100% !important; margin: auto !important; padding-left: 10px !important; padding-right: 10px !important; }
      .card-content { padding: 24px 18px !important; }
      .header-padding { padding: 24px 12px 16px 12px !important; }
      .hero-title { font-size: 26px !important; line-height: 1.25 !important; }
      .hero-logo { width: 42px !important; height: 42px !important; }
      .header-labs-img { width: 46px !important; height: 17px !important; }
      .signoff-labs-img { width: 31px !important; height: 11px !important; }
      .footer-labs-img { width: 20px !important; height: 7px !important; }
      .footer-content { padding: 24px 12px !important; font-size: 11px !important; }
    }
    @media (prefers-color-scheme: dark) {
      .dm-outer-bg { background-color: #141413 !important; background-image: linear-gradient(#141413, #141413) !important; }
      .dm-card-bg { background-color: #FBF9F5 !important; background-image: linear-gradient(#FBF9F5, #FBF9F5) !important; color: #2C2A26 !important; }
      .dm-card-bar { background-color: #F4F2EB !important; background-image: linear-gradient(#F4F2EB, #F4F2EB) !important; }
      .dm-dark-ink { color: #141413 !important; }
      .dm-body-ink { color: #2C2A26 !important; }
    }
    [data-ogsb] .dm-outer-bg { background-color: #141413 !important; background-image: linear-gradient(#141413, #141413) !important; }
    [data-ogsb] .dm-card-bg { background-color: #FBF9F5 !important; background-image: linear-gradient(#FBF9F5, #FBF9F5) !important; }
    [data-ogsb] .dm-card-bar { background-color: #F4F2EB !important; background-image: linear-gradient(#F4F2EB, #F4F2EB) !important; }
    [data-ogsc] .dm-dark-ink { color: #141413 !important; }
    [data-ogsc] .dm-body-ink { color: #2C2A26 !important; }
  </style>
</head>

<body class="dm-outer-bg" bgcolor="#141413" style="margin: 0; padding: 0; width: 100% !important; background-color: #141413; background-image: linear-gradient(#141413, #141413); -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden; mso-hide: all; font-family: sans-serif;">
    ${escapeHtml(subject)}
  </div>

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#141413" class="dm-outer-bg" style="width: 100% !important; min-width: 100% !important; background-color: #141413; background-image: linear-gradient(#141413, #141413); min-height: 100%;">
    <tr>
      <td align="center" bgcolor="#141413" class="dm-outer-bg" style="padding: 28px 10px 32px 10px; background-color: #141413; background-image: linear-gradient(#141413, #141413);">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="email-container" style="max-width: 580px; width: 100%; margin: 0 auto;">

          <tr>
            <td class="header-padding" align="left" style="padding: 6px 4px 18px 4px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="left" style="vertical-align: middle;">
                    <span style="display: inline-block; line-height: 1;">
                      <span style="font-family: 'Newsreader', Georgia, 'Times New Roman', serif; font-size: 25px; font-weight: 500; color: #D6454E; letter-spacing: -0.5px; vertical-align: baseline;">Code</span><img src="https://thecodelabs.org/assets/labs-wordmark-light.png" alt="LABS" width="52" height="19" class="header-labs-img" style="display: inline-block; width: 52px; height: 19px; border: 0; outline: none; vertical-align: baseline; margin-left: 3px;" />
                    </span>
                  </td>
                  <td align="right" style="vertical-align: middle;">
                    <span style="display: inline-block; font-family: 'JetBrains Mono', 'SF Mono', Consolas, Monaco, monospace; font-size: 11px; font-weight: 500; color: #B0AEA5; background-color: #1E1E1C; border: 1px solid rgba(255, 255, 255, 0.12); padding: 5px 12px; border-radius: 9999px; letter-spacing: 0.5px;">
                      JMIT
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="dm-card-bg" style="background-color: #FBF9F5; background-image: linear-gradient(#FBF9F5, #FBF9F5); border: 1px solid #2C2B27; border-radius: 18px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.35); overflow: hidden;">
                <tr>
                  <td class="card-content dm-card-bg dm-body-ink" style="padding: 38px 34px 34px 34px; background-color: #FBF9F5; background-image: linear-gradient(#FBF9F5, #FBF9F5); color: #2C2A26;">

                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td align="left" style="vertical-align: middle;">
                          <h1 class="hero-title dm-dark-ink" style="margin: 0 0 22px 0; font-family: 'Newsreader', Georgia, 'Times New Roman', serif; font-size: 32px; font-weight: 500; color: #141413; line-height: 1.22; letter-spacing: -0.6px;">
                            ${escapeHtml(emailTitle)}
                          </h1>
                        </td>
                        <td align="right" style="vertical-align: top; width: 62px; padding-left: 10px; padding-bottom: 14px;">
                          <img src="https://thecodelabs.org/assets/logo-inverted.png" alt="CodeLABS Logo" width="52" height="52" class="hero-logo" style="display: block; width: 52px; height: 52px; border: 0; outline: none; border-radius: 8px;">
                        </td>
                      </tr>
                    </table>

                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.65; color: #2C2A26;">
                          <div style="margin: 0 0 22px 0; white-space: pre-line; word-break: break-word;">${escapeHtml(bodyText)}</div>

                          <div style="margin: 0 0 24px 0;">
                            <a href="${escapeHtml(verifyUrl)}" style="display: inline-block; background-color: #141413; color: #FBF9F5; font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 600; padding: 11px 20px; border-radius: 9999px; text-decoration: none;">
                              Verify &amp; View Credential &rarr;
                            </a>
                          </div>

                          <div style="height: 1px; background-color: #E8E5DC; margin: 22px 0 20px 0;"></div>

                          <div style="margin: 0; color: #2C2A26; white-space: pre-line; word-break: break-word;">${escapeHtml(regards)}</div>
                          <div style="margin: 6px 0 0 0; line-height: 1.25; color: #141413;">
                            <span style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 15px; font-weight: 600; color: #141413; vertical-align: baseline;">Team </span><span style="font-family: 'Newsreader', Georgia, 'Times New Roman', serif; font-size: 17px; color: #BC363E; font-weight: 600; vertical-align: baseline;">Code</span><img src="https://thecodelabs.org/assets/labs-wordmark-dark.png" alt="LABS" width="34" height="12" class="signoff-labs-img" style="display: inline-block; width: 34px; height: 12.5px; border: 0; outline: none; vertical-align: baseline; margin-left: 2px;" />
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td class="dm-card-bar" style="background-color: #F4F2EB; background-image: linear-gradient(#F4F2EB, #F4F2EB); border-top: 1px solid #EAE7DC; padding: 14px 34px; text-align: center;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td align="center" style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; color: #6A6861;">
                          Have any questions? Reach us at
                          <a href="mailto:codelabs@jmit.ac.in" style="color: #BC363E; font-weight: 600; text-decoration: none;">codelabs@jmit.ac.in</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding: 24px 16px 12px 16px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center">
                <tr>
                  <td style="padding: 0 4px;"><span style="display: inline-block; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #85837A; background-color: #1E1E1C; border: 1px solid rgba(255, 255, 255, 0.08); padding: 4px 10px; border-radius: 9999px;">AI &amp; ML</span></td>
                  <td style="padding: 0 4px;"><span style="display: inline-block; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #85837A; background-color: #1E1E1C; border: 1px solid rgba(255, 255, 255, 0.08); padding: 4px 10px; border-radius: 9999px;">Fullstack Dev</span></td>
                  <td style="padding: 0 4px;"><span style="display: inline-block; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #85837A; background-color: #1E1E1C; border: 1px solid rgba(255, 255, 255, 0.08); padding: 4px 10px; border-radius: 9999px;">Technical DSA</span></td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="footer-content" align="center" style="padding: 0 16px 16px 16px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; line-height: 1.6; color: #85837A; text-align: center;">
              <p style="margin: 0 0 6px 0; font-weight: 500; color: #B0AEA5;">Official Technical &amp; Computing Club</p>
              <p style="margin: 0 0 12px 0; max-width: 440px; margin-left: auto; margin-right: auto; color: #85837A;">Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, Haryana.</p>
              <p style="margin: 0; font-size: 11px; color: #605E57;">
                &copy; 2026 <span style="font-family: 'Newsreader', Georgia, 'Times New Roman', serif; color: #D6454E; font-weight: 500;">Code</span><img src="https://thecodelabs.org/assets/labs-wordmark-muted.png" alt="LABS" width="23" height="8" class="footer-labs-img" style="display: inline-block; width: 23px; height: 8.5px; border: 0; outline: none; vertical-align: baseline; margin-left: 1.5px;" /> JMIT &bull; <a href="mailto:codelabs@jmit.ac.in" style="color: #85837A; text-decoration: underline;">codelabs@jmit.ac.in</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendCertificateIssuedEmail(certificate, baseUrl) {
  const apiKey = String(process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    return { skipped: true, reason: 'RESEND_API_KEY not configured' };
  }

  const toEmail = deriveJmitEmail(certificate.studentName, certificate.rollNumber);
  if (!toEmail) {
    return { skipped: true, reason: 'Missing first name or roll number for email' };
  }

  const siteOrigin = (baseUrl || process.env.PUBLIC_SITE_URL || 'https://thecodelabs.org').replace(/\/$/, '');
  const verifyUrl = `${siteOrigin}/verify/${encodeURIComponent(certificate.certificateId)}`;
  const isParticipation = String(certificate.certificateType || 'participation').toLowerCase() === 'participation';
  const formattedDate = certificate.issueDate
    ? new Date(certificate.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

  const emailTitle = isParticipation ? 'Your Certificate is Ready' : 'Congratulations on Your Achievement';
  const subject = `Your CodeLABS Certificate - ${certificate.eventOrDomain} (${certificate.certificateId})`;

  const lines = [
    `Hi ${String(certificate.studentName || '').trim()},`,
    '',
    `Your official CodeLABS ${isParticipation ? 'Certificate of Participation' : 'Certificate of Achievement'} for ${certificate.eventOrDomain} has been issued and verified.`,
    '',
    `Certificate ID: ${certificate.certificateId}`,
    certificate.rollNumber ? `Roll Number: ${certificate.rollNumber}` : null,
    certificate.roleOrRank ? `Role / Recognition: ${certificate.roleOrRank}` : null,
    certificate.track ? `Track: ${certificate.track}` : null,
    formattedDate ? `Issue Date: ${formattedDate}` : null,
    '',
    'Your e-Copy PDF is attached to this email. You can also verify it anytime or add it to your LinkedIn profile using the button below.'
  ].filter((line) => line !== null);

  const html = buildCertificateEmailHtml({
    emailTitle,
    subject,
    bodyText: lines.join('\n'),
    verifyUrl
  });

  const attachments = [];
  try {
    const pdfBuffer = await generateCertificatePdfBuffer(certificate, siteOrigin);
    const safeId = String(certificate.certificateId || 'CodeLABS').replace(/[^a-zA-Z0-9_-]/g, '_');
    attachments.push({
      filename: `${safeId}_CodeLABS_Certificate.pdf`,
      content: pdfBuffer.toString('base64')
    });
  } catch (pdfErr) {
    console.warn('[CertificateEmail] PDF attachment skipped:', pdfErr.message);
  }

  const fromEmail =
    String(process.env.RESEND_FROM_EMAIL || '').trim() ||
    'CL Operations <certificates@thecodelabs.org>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: 'codelabs@jmit.ac.in',
      subject,
      html,
      ...(attachments.length > 0 ? { attachments } : {})
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Resend API error (${res.status})`);
  }

  return { sent: true, to: toEmail, id: data.id || '' };
}

async function sendBulkCertificateEmails(certificates, baseUrl) {
  const apiKey = String(process.env.RESEND_API_KEY || '').trim();
  if (!apiKey || !Array.isArray(certificates) || certificates.length === 0) {
    return { sentCount: 0, skippedCount: certificates?.length || 0, failedCount: 0 };
  }

  let sentCount = 0;
  let skippedCount = 0;
  let failedCount = 0;
  const BATCH_SIZE = 5;

  for (let i = 0; i < certificates.length; i += BATCH_SIZE) {
    const batch = certificates.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map((cert) => sendCertificateIssuedEmail(cert, baseUrl))
    );
    for (const r of results) {
      if (r.status === 'fulfilled') {
        if (r.value?.sent) sentCount++;
        else skippedCount++;
      } else {
        failedCount++;
      }
    }
  }

  return { sentCount, skippedCount, failedCount };
}

module.exports = {
  deriveJmitEmail,
  sendCertificateIssuedEmail,
  sendBulkCertificateEmails
};
