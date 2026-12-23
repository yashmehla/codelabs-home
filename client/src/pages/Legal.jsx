import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { setPageSEO } from '../utils/seo';

const SECTION_META = {
  overview: {
    title: 'Legal, Privacy & Policies',
    description: 'Official Privacy Policy, Terms & Conditions, Disclaimers, and CodeLABS AI enquiry notice for CodeLABS JMIT Radaur.',
    path: '/legal'
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'How CodeLABS JMIT collects, uses, stores, and protects candidate application and portal data.',
    path: '/legal/privacy'
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Official Terms & Conditions governing thecodelabs.org, apply.thecodelabs.org, and certificate verification.',
    path: '/legal/terms'
  },
  disclaimers: {
    title: 'Disclaimers & AI Notice',
    description: 'Official disclaimers for CodeLABS JMIT portals, admissions, certificates, and CodeLABS AI email handling.',
    path: '/legal/disclaimers'
  }
};

function SectionNav({ current }) {
  const items = [
    { id: 'overview', to: '/legal', label: 'All Legal' },
    { id: 'privacy', to: '/legal/privacy', label: 'Privacy Policy' },
    { id: 'terms', to: '/legal/terms', label: 'Terms & Conditions' },
    { id: 'disclaimers', to: '/legal/disclaimers', label: 'Disclaimers' }
  ];

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.75rem' }}>
      {items.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          className={current === item.id ? 'btn-white btn-sm' : 'btn-outline btn-sm'}
          style={{ textDecoration: 'none' }}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}

export default function Legal() {
  const { section } = useParams();
  const active = section === 'privacy' || section === 'terms' || section === 'disclaimers' ? section : 'overview';
  const meta = SECTION_META[active];

  useEffect(() => {
    setPageSEO(meta);
  }, [meta]);

  return (
    <main className="section" style={{ paddingTop: '2.75rem', paddingBottom: '4.5rem' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        <div style={{ marginBottom: '1.65rem' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--accent-ice)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.55rem' }}>
            GOVERNANCE &amp; COMPLIANCE
          </div>
          <h1
            className="hero-title"
            style={{
              fontFamily: 'var(--font-serif)',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              fontSize: 'clamp(2rem, 5vw, 3.1rem)',
              marginBottom: '0.65rem',
              lineHeight: 1.08
            }}
          >
            {active === 'overview' && (
              <>
                Legal &amp; <span style={{ color: 'var(--accent-red-bright)' }}>Policies</span>
              </>
            )}
            {active === 'privacy' && (
              <>
                Privacy <span style={{ color: 'var(--accent-red-bright)' }}>Policy</span>
              </>
            )}
            {active === 'terms' && (
              <>
                Terms &amp; <span style={{ color: 'var(--accent-red-bright)' }}>Conditions</span>
              </>
            )}
            {active === 'disclaimers' && (
              <>
                Disclaimers &amp; <span style={{ color: 'var(--accent-red-bright)' }}>AI Notice</span>
              </>
            )}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', lineHeight: 1.6, margin: 0 }}>
            Applies to <strong>thecodelabs.org</strong>, <strong>apply.thecodelabs.org</strong>, and official CodeLABS JMIT portals. Last updated December 2026.
          </p>
        </div>

        <SectionNav current={active} />

        {active === 'overview' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.25rem'
            }}
          >
            <section className="claude-card" style={{ padding: '1.65rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-ice)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                  01 / DATA &amp; INTAKE
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 500, margin: '0 0 0.75rem', color: 'var(--text-primary)' }}>
                  Privacy Policy
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.65, margin: 0 }}>
                  Explains what candidate and academic details are collected on <code>apply.thecodelabs.org</code>, how <code>/status</code> lookup works, and how records are processed via Tally, MongoDB, and Resend without third-party data sales.
                </p>
              </div>
              <div>
                <Link to="/legal/privacy" className="btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                  Read Privacy Policy →
                </Link>
              </div>
            </section>

            <section className="claude-card" style={{ padding: '1.65rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-ice)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                  02 / USAGE &amp; CONDUCT
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 500, margin: '0 0 0.75rem', color: 'var(--text-primary)' }}>
                  Terms &amp; Conditions
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.65, margin: 0 }}>
                  Governs acceptable use of CodeLABS websites, candidate intake forms, QR interview passes, branding and open-source licensing, and official certificate verification on <code>/verify</code>.
                </p>
              </div>
              <div>
                <Link to="/legal/terms" className="btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                  Read Terms &amp; Conditions →
                </Link>
              </div>
            </section>

            <section className="claude-card" style={{ padding: '1.65rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-ice)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                  03 / DISCLOSURES
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 500, margin: '0 0 0.75rem', color: 'var(--text-primary)' }}>
                  Disclaimers
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.65, margin: 0 }}>
                  Clarifies that submitting an application does not guarantee cohort selection, interview slots are subject to schedule updates, and portals are operated on an as-available basis for JMIT Radaur.
                </p>
              </div>
              <div>
                <Link to="/legal/disclaimers" className="btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                  Read Disclaimers →
                </Link>
              </div>
            </section>

            <section className="claude-card" style={{ padding: '1.65rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-ice)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                  04 / EMAIL &amp; AI NOTICE
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 500, margin: '0 0 0.75rem', color: 'var(--text-primary)' }}>
                  Enquiries &amp; CodeLABS AI
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.65, margin: 0 }}>
                  General enquiries sent by emailing{' '}
                  <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red-bright)', textDecoration: 'underline' }}>
                    codelabs@jmit.ac.in
                  </a>{' '}
                  may be handled, triaged, or responded to by <strong>CodeLABS AI</strong> alongside or prior to human review.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                <Link to="/legal/disclaimers" className="btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                  Full AI Notice →
                </Link>
                <a href="mailto:codelabs@jmit.ac.in" className="btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                  Email CodeLABS
                </a>
              </div>
            </section>
          </div>
        )}

        {active === 'privacy' && (
          <section className="claude-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'grid', gap: '0.95rem', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7 }}>
              <p style={{ margin: 0 }}>
                <strong>1. Information Collected During Applications:</strong> When you apply through <code>apply.thecodelabs.org</code>, we collect the details you submit in the application form, including Full Name, Institute Email ID, Phone Number, Roll Number, Class/Section, Year, Department, Domain Preference, Experience Level, optional developer profile links (GitHub, LinkedIn, LeetCode, Codeforces), and written responses.
              </p>
              <p style={{ margin: 0 }}>
                <strong>2. How Application Data Is Used:</strong> Submitted data is used strictly for candidate evaluation, shortlisting, scheduling technical interviews, issuing QR check-in passes and attendance queue tokens, sending recruitment status emails, and powering the candidate status tracker (<code>/status</code>).
              </p>
              <p style={{ margin: 0 }}>
                <strong>3. Status Tracking &amp; Confidentiality:</strong> Candidates can view their live application stage on <code>apply.thecodelabs.org/status</code> using their submission Email + Mobile Number or their direct Application ID link. Internal reviewer notes and committee deliberations are never exposed publicly. Final selection and rejection outcomes appear on <code>/status</code> once the official decision email is dispatched.
              </p>
              <p style={{ margin: 0 }}>
                <strong>4. Storage, Third-Party Processors &amp; Retention:</strong> Application submissions are collected via Tally, stored in MongoDB for cohort administration, and transactional notifications are delivered via Resend. We do not sell or share candidate information with third-party advertisers. You may request correction or removal of your application record by emailing{' '}
                <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red-bright)', textDecoration: 'underline' }}>
                  codelabs@jmit.ac.in
                </a>.
              </p>
            </div>
          </section>
        )}

        {active === 'terms' && (
          <section className="claude-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'grid', gap: '0.95rem', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7 }}>
              <p style={{ margin: 0 }}>
                <strong>1. Scope:</strong> These terms govern your use of the official CodeLABS websites, candidate intake portal (<code>apply.thecodelabs.org</code>), status tracker (<code>/status</code>), credential verification portal (<code>/verify</code>), and related club services at Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur.
              </p>
              <p style={{ margin: 0 }}>
                <strong>2. Acceptable Use:</strong> You agree not to misuse portal endpoints, attempt unauthorized access to administrative routes, scrape or enumerate candidate records, forge credentials or QR passes, or submit false/impersonated application information.
              </p>
              <p style={{ margin: 0 }}>
                <strong>3. Branding &amp; Intellectual Property:</strong> The CodeLABS name, wordmark, logos, official certificates, and portal designs belong to CodeLABS JMIT. Open-source repositories remain subject to their respective repository licenses (MIT / AGPL-3.0), which do not grant trademark or branding rights.
              </p>
              <p style={{ margin: 0 }}>
                <strong>4. Credential Verification:</strong> Official certificates issued by CodeLABS are valid only when verifiable via a genuine Certificate ID on <code>thecodelabs.org/verify</code>. CodeLABS reserves the right to revoke certificates issued in error or obtained through misconduct.
              </p>
            </div>
          </section>
        )}

        {active === 'disclaimers' && (
          <section className="claude-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'grid', gap: '0.95rem', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7 }}>
              <p style={{ margin: 0 }}>
                <strong>1. General Enquiries &amp; CodeLABS AI Notice:</strong> General enquiries sent by emailing{' '}
                <a href="mailto:codelabs@jmit.ac.in" style={{ color: 'var(--accent-red-bright)', textDecoration: 'underline' }}>
                  codelabs@jmit.ac.in
                </a>{' '}
                may be handled, triaged, or responded to by <strong>CodeLABS AI</strong> alongside or prior to review by a human club coordinator. Please avoid sending sensitive passwords or confidential personal documents in general enquiry emails.
              </p>
              <p style={{ margin: 0 }}>
                <strong>2. No Guarantee of Selection:</strong> Submitting an application through <code>apply.thecodelabs.org</code> or attending an interview does not guarantee shortlisting, domain placement, or membership. Final cohort decisions rest with the CodeLABS Hiring Team and Council.
              </p>
              <p style={{ margin: 0 }}>
                <strong>3. Portal &amp; Schedule Availability:</strong> Interview schedules, queue token estimates, and portal services are provided on a best-effort basis and may be updated by coordinators as cohort logistics require. Always refer to your official email and <code>/status</code> page for the latest schedule.
              </p>
              <p style={{ margin: 0 }}>
                <strong>4. Escalation to Human Review:</strong> If an enquiry requires official committee intervention (such as certificate corrections, application edits, or data deletion requests), include your Application ID or Certificate ID clearly in your email so it can be routed to an administrator.
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
