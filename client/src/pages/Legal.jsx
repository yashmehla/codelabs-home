import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { setPageSEO } from '../utils/seo';

const SECTION_META = {
  overview: {
    title: 'Legal',
    description: 'Official Privacy Policy and Terms & Conditions for thecodelabs.org (CodeLABS, an authorized technical club under the CSE Department, JMIT Radaur).',
    path: '/legal'
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'Privacy Policy for thecodelabs.org covering public portal usage, credential verification, newsroom, events, and enquiry communications.',
    path: '/legal/privacy'
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Terms & Conditions for thecodelabs.org covering institutional authorization under CSE Department JMIT, events, intellectual property, verification, and CodeLABS AI enquiries.',
    path: '/legal/terms'
  },
  copyright: {
    title: 'Copyright Infringement & DMCA Policy',
    description: 'Official Copyright Infringement and DMCA Policy for CodeLABS JMIT Radaur, recognizing the Indian Copyright Act, 1957 and US DMCA notice procedures.',
    path: '/legal/copyright'
  }
};

const TABS = [
  { id: 'overview', to: '/legal', label: 'Overview' },
  { id: 'privacy', to: '/legal/privacy', label: 'Privacy Policy' },
  { id: 'terms', to: '/legal/terms', label: 'Terms & Conditions' },
  { id: 'copyright', to: '/legal/copyright', label: 'Copyright & DMCA' }
];

const linkStyle = {
  color: 'var(--text-primary)',
  textDecoration: 'underline',
  textUnderlineOffset: '3px'
};

const sectionHeadingStyle = {
  fontSize: '1.08rem',
  fontWeight: 600,
  color: 'var(--text-primary)',
  margin: '0 0 0.55rem',
  letterSpacing: '-0.01em'
};

const paragraphStyle = {
  margin: 0,
  color: 'var(--text-secondary)',
  fontSize: '0.94rem',
  lineHeight: 1.72
};

export default function Legal() {
  const { section } = useParams();
  const active =
    section === 'privacy'
      ? 'privacy'
      : section === 'terms'
        ? 'terms'
        : section === 'copyright' || section === 'dmca'
          ? 'copyright'
          : 'overview';
  const meta = SECTION_META[active];

  useEffect(() => {
    setPageSEO(meta);
  }, [meta]);

  return (
    <main style={{ paddingTop: '2.75rem', paddingBottom: '5rem' }}>
      <div className="container" style={{ maxWidth: active === 'overview' ? '920px' : '780px' }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
          <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>CodeLABS</Link>
          <span style={{ margin: '0 0.45rem' }}>/</span>
          {active === 'overview' ? (
            <span style={{ color: 'var(--text-secondary)' }}>Legal</span>
          ) : (
              <>
                <Link to="/legal" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Legal</Link>
                <span style={{ margin: '0 0.45rem' }}>/</span>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {active === 'privacy'
                    ? 'Privacy Policy'
                    : active === 'terms'
                      ? 'Terms & Conditions'
                      : 'Copyright & DMCA Policy'}
                </span>
              </>
          )}
        </nav>

        <header style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.12)', paddingBottom: '1.35rem', marginBottom: '1.5rem' }}>
          <h1
            style={{
              fontFamily: 'var(--font-sans, system-ui, -apple-system, sans-serif)',
              fontWeight: 600,
              fontSize: 'clamp(1.75rem, 3.2vw, 2.25rem)',
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
              margin: '0 0 0.65rem',
              lineHeight: 1.2
            }}
          >
            {active === 'overview' && 'Legal & Policies (thecodelabs.org)'}
            {active === 'privacy' && 'Privacy Policy'}
            {active === 'terms' && 'Terms & Conditions'}
            {active === 'copyright' && 'Copyright Infringement and DMCA Policy'}
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <span>Effective Date: {active === 'copyright' ? 'December 26, 2026' : 'December 23, 2026'}</span>
            <span>Last Updated: December 26, 2026</span>
            <span>Scope: thecodelabs.org</span>
            <span>Authority: CSE Department, JMIT Radaur</span>
          </div>
        </header>

        <div
          role="navigation"
          aria-label="Legal Documents"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.5rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            marginBottom: '2rem'
          }}
        >
          {TABS.map((tab) => {
            const isActive = active === tab.id;
            return (
              <Link
                key={tab.id}
                to={tab.to}
                style={{
                  padding: '0.5rem 0 0.7rem',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                  textDecoration: 'none',
                  borderBottom: isActive ? '2px solid var(--text-primary)' : '2px solid transparent',
                  marginBottom: '-1px'
                }}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        {active === 'overview' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.5rem'
            }}
          >
            <section
              style={{
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.015)',
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.25rem'
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.65rem' }}>
                  Privacy Policy
                </h2>
                <p style={{ ...paragraphStyle, marginBottom: '1rem' }}>
                  Governs data handling on <code>thecodelabs.org</code>, including public directory listings, event media, certificate verification lookups on <code>/verify</code>, and email enquiries.
                </p>
                <ul style={{ margin: 0, paddingLeft: '1.15rem', color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>
                  <li>Public website telemetry and minimal data footprint</li>
                  <li>Certificate verification lookups on /verify</li>
                  <li>Member profiles, newsroom, and event records</li>
                  <li>Correction and removal requests via email</li>
                </ul>
              </div>
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1rem' }}>
                <Link to="/legal/privacy" style={{ ...linkStyle, fontSize: '0.9rem', fontWeight: 500 }}>
                  Read Privacy Policy →
                </Link>
              </div>
            </section>

            <section
              style={{
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.015)',
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.25rem'
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.65rem' }}>
                  Terms &amp; Conditions
                </h2>
                <p style={{ ...paragraphStyle, marginBottom: '1rem' }}>
                  Establishes institutional governance under the CSE Department at JMIT Radaur, website usage rules, credential verification, disclaimers, and CodeLABS AI enquiry handling.
                </p>
                <ul style={{ margin: 0, paddingLeft: '1.15rem', color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>
                  <li>Authorized club status under CSE Department, JMIT</li>
                  <li>Events, workshops, and academic conduct</li>
                  <li>Intellectual property and /verify authenticity</li>
                  <li>Disclaimers &amp; CodeLABS AI email notice</li>
                </ul>
              </div>
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1rem' }}>
                <Link to="/legal/terms" style={{ ...linkStyle, fontSize: '0.9rem', fontWeight: 500 }}>
                  Read Terms &amp; Conditions →
                </Link>
              </div>
            </section>

            <section
              style={{
                gridColumn: '1 / -1',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.015)',
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.25rem'
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.65rem' }}>
                  Copyright Infringement &amp; DMCA Policy
                </h2>
                <p style={{ ...paragraphStyle, marginBottom: '0.85rem' }}>
                  Explains how to report suspected copyright infringement involving CodeLABS-operated platforms, repositories, or events under the Indian Copyright Act, 1957 and US DMCA procedures, as well as how affected users may submit a response or counter-notification.
                </p>
                <ul style={{ margin: 0, paddingLeft: '1.15rem', color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>
                  <li>Scope and copyright under the Copyright Act, 1957 (India)</li>
                  <li>Notice requirements, review process, and counter-notifications</li>
                  <li>Repeat infringement policy and official contact (codelabs@jmit.ac.in)</li>
                </ul>
              </div>
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1rem' }}>
                <Link to="/legal/copyright" style={{ ...linkStyle, fontSize: '0.9rem', fontWeight: 500 }}>
                  Read Copyright &amp; DMCA Policy →
                </Link>
              </div>
            </section>
          </div>
        )}

        {active === 'privacy' && (
          <article style={{ display: 'grid', gap: '1.75rem' }}>
            <section>
              <h2 style={sectionHeadingStyle}>1. Scope of This Privacy Policy</h2>
              <p style={paragraphStyle}>
                This Privacy Policy applies to the main website of CodeLABS (<code>thecodelabs.org</code>), operated as an authorized technical club under the Department of Computer Science &amp; Engineering (CSE Department) at Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, Haryana. Recruitment applications submitted on <code>apply.thecodelabs.org</code> are governed separately by the{' '}
                <a href="https://apply.thecodelabs.org/legal/privacy" target="_blank" rel="noopener noreferrer" style={linkStyle}>
                  Candidate Intake Privacy Policy
                </a>.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>2. Public Website, Analytics, and Technical Logs</h2>
              <p style={paragraphStyle}>
                Browsing <code>thecodelabs.org</code> does not require account registration or login. We use <strong>Google Analytics</strong> (<code>gtag.js</code>) to understand aggregated traffic, page views, and device/browser compatibility, which may use cookies or pseudonymous usage identifiers. Standard hosting infrastructure may also record basic technical request metadata (such as IP address, user-agent, and timestamps) for security, uptime monitoring, and abuse prevention. CodeLABS does not sell user data or run third-party advertising networks.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>3. Credential Verification (/verify)</h2>
              <p style={paragraphStyle}>
                When a Certificate ID is queried on <code>thecodelabs.org/verify</code>, the portal displays official credential metadata (such as recipient name, event or cohort title, domain/role, and issue status) solely to enable third-party academic and employer verification. Queries are checked against official club records and are not indexed for commercial profiling.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>4. Members Directory, Newsroom, and Event Records</h2>
              <p style={paragraphStyle}>
                Publicly displayed member, lead, and alumni profiles (including names, academic roles, and optional developer links) as well as newsroom announcements and event summaries are published with institutional authorization for club and CSE Department representation.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>5. Corrections and Takedown Requests</h2>
              <p style={paragraphStyle}>
                Current members, alumni, or certificate holders may request profile updates, credential corrections, or removal of inaccurate public listings by emailing{' '}
                <a href="mailto:codelabs@jmit.ac.in" style={linkStyle}>codelabs@jmit.ac.in</a>{' '}
                with relevant verification details (such as Certificate ID or institutional roll number).
              </p>
            </section>
          </article>
        )}

        {active === 'terms' && (
          <article style={{ display: 'grid', gap: '1.75rem' }}>
            <section>
              <h2 style={sectionHeadingStyle}>1. Institutional Authorization &amp; Governance</h2>
              <p style={paragraphStyle}>
                CodeLABS is an authorized technical and computing club of Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, Haryana. All club events, technical workshops, hackathons, domain tracks, certifications, and official activities are conducted under the supervision and umbrella of the <strong>Department of Computer Science &amp; Engineering (CSE Department), JMIT Radaur</strong>, in alignment with institute policies and academic regulations.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>2. Scope and Acceptable Use</h2>
              <p style={paragraphStyle}>
                These Terms &amp; Conditions govern your use of <code>thecodelabs.org</code>, including the Domains directory, Members &amp; Leads showcase, Events pipeline, Official Newsroom, and Certificate Verification portal (<code>/verify</code>). You agree not to scrape, enumerate certificate IDs, disrupt services, impersonate club office-bearers, or attempt unauthorized access to administrative endpoints. Recruitment applications are governed separately at{' '}
                <a href="https://apply.thecodelabs.org/legal/terms" target="_blank" rel="noopener noreferrer" style={linkStyle}>
                  apply.thecodelabs.org/legal/terms
                </a>.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>3. Events, Activities, and Code of Conduct</h2>
              <p style={paragraphStyle}>
                Participation in CodeLABS events, coding contests, sessions, and projects under the CSE Department, JMIT is subject to institutional discipline, academic integrity, and respectful conduct. Plagiarism, falsification of project submissions, or disruptive behavior during club activities may result in disqualification or revocation of club privileges and credentials.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>4. Intellectual Property and Official Certificates</h2>
              <p style={paragraphStyle}>
                The CodeLABS name, wordmark, logos, official certificates, and website design belong to CodeLABS (CSE Department, JMIT Radaur). Open-source projects published by the club remain governed by their respective repository licenses (such as MIT or AGPL-3.0), which do not grant trademark or branding rights. Official certificates are authentic only when verifiable via a valid Certificate ID at <code>thecodelabs.org/verify</code>; CodeLABS reserves the right to revoke certificates issued in error or obtained through misconduct.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>5. Disclaimers</h2>
              <p style={paragraphStyle}>
                <code>thecodelabs.org</code>, event schedules, newsroom articles, and verification lookups are provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis. Event dates, speaker lineups, and domain tracks may be updated by the CodeLABS Council or CSE Department faculty coordinators as academic schedules require. External links (such as GitHub, LinkedIn, or JMIT pages) are governed by their respective organizations&apos; policies.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>6. General Enquiries and CodeLABS AI Notice</h2>
              <p style={paragraphStyle}>
                General enquiries sent by emailing{' '}
                <a href="mailto:codelabs@jmit.ac.in" style={linkStyle}>codelabs@jmit.ac.in</a>{' '}
                may be handled, triaged, or responded to by <strong>CodeLABS AI</strong> alongside or prior to review by a human coordinator. Do not include passwords or sensitive personal documents in general enquiry emails. Matters requiring formal review (including certificate corrections or institutional escalations) should state your Certificate ID or Roll Number clearly so they can be routed to a club administrator or CSE Department coordinator.
              </p>
            </section>
          </article>
        )}

        {active === 'copyright' && (
          <article style={{ display: 'grid', gap: '1.75rem' }}>
            <section>
              <p style={{ ...paragraphStyle, marginBottom: '0.9rem' }}>
                CodeLABS respects the intellectual property rights of creators, authors, developers, publishers, and other rights holders. We expect members, contributors, applicants, and users of CodeLABS-managed platforms and services to respect those rights as well.
              </p>
              <p style={{ ...paragraphStyle, marginBottom: '0.9rem' }}>
                This policy explains how to report suspected copyright infringement involving content made available through CodeLABS, how affected users may respond to a complaint, and how CodeLABS may address repeated infringement.
              </p>
              <p style={paragraphStyle}>
                Because CodeLABS is based in India, this policy primarily recognises the <strong>Copyright Act, 1957 (India)</strong> and other applicable Indian laws. It also provides a process for receiving notices that invoke the <strong>Digital Millennium Copyright Act of 1998 (DMCA), United States</strong>, where relevant. The DMCA process described here does not mean that CodeLABS is a US-based service provider or that it has registered a DMCA-designated agent with the US Copyright Office.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>1. Scope</h2>
              <p style={{ ...paragraphStyle, marginBottom: '0.85rem' }}>
                This policy applies to material submitted, uploaded, shared, displayed, or otherwise made available through CodeLABS-operated websites, applications, repositories, events, or other services. Examples may include source code, software, documentation, notes, articles, photographs, illustrations, graphics, videos, audio, and other creative or educational material.
              </p>
              <p style={paragraphStyle}>
                This policy does not determine ownership of a work or replace the terms of any licence under which that work is distributed. A work being publicly accessible online does not, by itself, mean that it may be copied, republished, or redistributed.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>2. Copyright under Indian law</h2>
              <p style={{ ...paragraphStyle, marginBottom: '0.85rem' }}>
                The Copyright Act, 1957 protects qualifying original literary, dramatic, musical, and artistic works, cinematograph films, and sound recordings. Computer programs are treated as literary works under the Act. Section 14 describes the exclusive rights associated with copyright. Section 51 addresses when copyright is infringed, including certain unauthorised acts involving those exclusive rights. Section 52 lists acts that do not constitute infringement, including specified fair-dealing purposes and other statutory exceptions.
              </p>
              <p style={paragraphStyle}>
                A copyright complaint should therefore identify the protected work and explain the rights allegedly affected. CodeLABS will consider the information provided and any applicable licence, permission, exception, or other relevant circumstances before deciding what action is appropriate.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>3. Reporting copyright infringement</h2>
              <p style={{ ...paragraphStyle, marginBottom: '0.85rem' }}>
                If you believe that material available through a CodeLABS service infringes copyright that you own or are authorised to represent, send a written notice to the contact listed in <strong>Section 7</strong> with the subject line <strong>Copyright Infringement Notice</strong>. To help us assess the complaint, include:
              </p>
              <ol style={{ margin: '0 0 0.85rem', paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.72, display: 'grid', gap: '0.4rem' }}>
                <li><strong>Your identity and authority:</strong> Your full name and, if applicable, the name of the organisation or rights holder you represent. Explain your authority to submit the notice.</li>
                <li><strong>Your contact details:</strong> A working email address and, where appropriate, a telephone number and postal address.</li>
                <li><strong>Identification of the copyrighted work:</strong> Describe the work you believe is protected. If several works are involved, provide a representative list.</li>
                <li><strong>Location of the material:</strong> Provide the exact URL or other information that allows us to locate the allegedly infringing material. Identify the specific content where possible.</li>
                <li><strong>Basis of the complaint:</strong> Explain why you believe the use is unauthorised and identify any relevant ownership or licensing information.</li>
                <li><strong>Good-faith statement:</strong> State that you have a good-faith belief that the disputed use is not authorised by the copyright owner, its authorised representative, or applicable law.</li>
                <li><strong>Accuracy and authority statement:</strong> Confirm that the information in the notice is accurate and that you are the copyright owner or are authorised to act on the owner&apos;s behalf.</li>
                <li><strong>Signature:</strong> Include a physical or electronic signature.</li>
              </ol>
              <p style={paragraphStyle}>
                A notice submitted under the DMCA should also contain the statements required by applicable US law, including the applicable statement under penalty of perjury. A notice concerning rights under Indian law should accurately state the complainant&apos;s authority and the basis of the claim. Do not make a statement under penalty of perjury unless that wording and obligation are applicable to your notice.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>4. Review and action on a notice</h2>
              <p style={{ ...paragraphStyle, marginBottom: '0.85rem' }}>
                CodeLABS may acknowledge receipt and review a notice for completeness and credibility. We may request additional information where the material, rights holder, authority, or location of the content is unclear. Depending on the circumstances and applicable law, CodeLABS may remove or restrict access to the reported material, ask the person who submitted it for an explanation or evidence of permission, preserve relevant records, or take another appropriate step.
              </p>
              <p style={paragraphStyle}>
                Where reasonably practicable, CodeLABS may notify the person who submitted the material and provide an opportunity to respond. We may decline to act on notices that are incomplete, misleading, abusive, or do not provide a reasonable basis to identify the material or the rights claimed. A report does not automatically establish infringement; CodeLABS&apos;s review is an administrative process and is not a court determination of copyright ownership or liability.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>5. Response and counter-notification</h2>
              <p style={{ ...paragraphStyle, marginBottom: '0.85rem' }}>
                If your material has been removed or access to it has been restricted following a copyright complaint, and you believe this happened because of a mistake, misidentification, licence, permission, or other valid basis, you may send a written response to the contact in Section 7 including:
              </p>
              <ol style={{ margin: '0 0 1rem', paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.72, display: 'grid', gap: '0.35rem' }}>
                <li>Your full name and contact details.</li>
                <li>Identification of the material removed or restricted and the URL or location where it appeared before the action.</li>
                <li>An explanation of why you believe the removal or restriction was mistaken or the use was authorised, including relevant licence terms, permissions, or other supporting information.</li>
                <li>A physical or electronic signature.</li>
              </ol>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.45rem' }}>
                DMCA counter-notifications
              </h3>
              <p style={{ ...paragraphStyle, marginBottom: '0.9rem' }}>
                If you are submitting a formal counter-notification under section 512(g) of the US DMCA, it must include the information required by that provision: identification of the removed material and its former location; a statement under penalty of perjury that you have a good-faith belief the material was removed or disabled as a result of mistake or misidentification; your name, address, and telephone number; the required consent to the jurisdiction of the appropriate US federal district court (or, if outside the United States, the relevant judicial district specified by the statute); and an agreement to accept service of process from the original complainant or their authorised agent. CodeLABS does not promise restoration on a fixed timetable merely upon receiving a response; any restoration will be considered in light of applicable law, the information received, and any court action or other legal restriction.
              </p>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.45rem' }}>
                Responses under Indian law
              </h3>
              <p style={paragraphStyle}>
                The Copyright Act, 1957 does not establish the same notice-and-counter-notice procedure as section 512 of the US DMCA. For complaints concerning Indian law, CodeLABS may consider a response and supporting documents as part of its review, but this internal process should not be understood as a statutory Indian counter-notice procedure.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>6. Repeat infringement and misuse of the process</h2>
              <p style={paragraphStyle}>
                CodeLABS may take appropriate action where a person repeatedly submits or distributes material that infringes another person&apos;s copyright, including content removal, restrictions on submissions or platform access, suspension of membership, or termination of access to a CodeLABS-managed service. CodeLABS may also take appropriate action in response to knowingly false, misleading, or abusive infringement notices or counter-notifications, assessed in context and subject to applicable law and institutional rules.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>7. Copyright contact</h2>
              <p style={{ ...paragraphStyle, marginBottom: '0.75rem' }}>
                <strong>CodeLABS</strong><br />
                Attn: Copyright Infringement Representative<br />
                JMIT, Radaur, Haryana, India<br />
                Email: <a href="mailto:codelabs@jmit.ac.in" style={linkStyle}>codelabs@jmit.ac.in</a>
              </p>
              <ul style={{ margin: '0 0 0.75rem', paddingLeft: '1.15rem', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7 }}>
                <li><strong>Copyright Infringement Notice:</strong> to report material you believe infringes copyright.</li>
                <li><strong>Copyright Counter-Notification:</strong> to respond to a removal or restriction.</li>
                <li><strong>Copyright Policy Enquiry:</strong> for general questions about this policy.</li>
              </ul>
              <p style={paragraphStyle}>
                Do not send passwords, payment details, or unrelated sensitive personal information with a notice.
              </p>
            </section>

            <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem' }}>
              <h2 style={sectionHeadingStyle}>8. Important legal information</h2>
              <p style={{ ...paragraphStyle, marginBottom: '0.85rem' }}>
                This policy is intended to explain CodeLABS&apos;s copyright-reporting and content-review process. It is not legal advice and does not create rights or obligations beyond those imposed by applicable law.
              </p>
              <p style={paragraphStyle}>
                References to the Indian Copyright Act, 1957 and the US DMCA are not a representation that every provision of either law applies to every CodeLABS service or situation. In particular, this policy does not represent that CodeLABS has registered a DMCA agent with the US Copyright Office or qualifies for any statutory safe harbour; the availability of any legal protection depends on the facts and applicable legal requirements. CodeLABS may update this policy when its services, procedures, or applicable legal requirements change.
              </p>
            </section>
          </article>
        )}
      </div>
    </main>
  );
}
