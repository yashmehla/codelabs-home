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
  }
};

const TABS = [
  { id: 'overview', to: '/legal', label: 'Overview' },
  { id: 'privacy', to: '/legal/privacy', label: 'Privacy Policy' },
  { id: 'terms', to: '/legal/terms', label: 'Terms & Conditions' }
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
  const active = section === 'privacy' || section === 'terms' ? section : 'overview';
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
                {active === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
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
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <span>Effective Date: December 23, 2026</span>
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
      </div>
    </main>
  );
}
