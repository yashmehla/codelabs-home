import React, { useState, useEffect } from 'react';
import { getMembers } from '../services/api';
import { setPageSEO } from '../utils/seo';
import LabsLogoSvg from '../components/LabsLogoSvg';

function normalizeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Derives all roles for a member strictly from database tiers and explicit classifications
 */
export function getMemberRoles(m) {
  const roles = [];
  const tiers = Array.isArray(m.tiers) && m.tiers.length > 0
    ? m.tiers
    : (m.tier ? [m.tier] : []);

  if (tiers.includes('mentor') || m.tier === 'mentor') {
    roles.push({ key: 'mentor', label: 'Faculty Mentor', color: '#38bdf8' });
  }
  if (tiers.includes('exec') || m.tier === 'exec') {
    roles.push({ key: 'exec', label: 'Executive Council', color: '#d6454e' });
  }
  if (tiers.includes('head') || tiers.includes('lead') || m.tier === 'head' || m.tier === 'lead') {
    roles.push({ key: 'head', label: 'Domain Head', color: '#cc785c' });
  }
  if (tiers.includes('member') || m.tier === 'member') {
    roles.push({ key: 'member', label: 'Core Member', color: '#b6c2d4' });
  }

  if (roles.length === 0) {
    const roleLower = (m.role || '').toLowerCase();
    if (roleLower.includes('faculty') || roleLower.includes('advisor')) {
      roles.push({ key: 'mentor', label: 'Faculty Mentor', color: '#38bdf8' });
    } else if (roleLower.includes('president') || roleLower.includes('secretary') || roleLower.includes('spokesperson')) {
      roles.push({ key: 'exec', label: 'Executive Council', color: '#d6454e' });
    } else if (roleLower.includes('head of domain') || roleLower.includes('domain head')) {
      roles.push({ key: 'head', label: 'Domain Head', color: '#cc785c' });
    } else {
      roles.push({ key: 'member', label: 'Core Member', color: '#b6c2d4' });
    }
  }

  return roles;
}

function MemberProfileCard({ member, featured = false }) {
  const linkedinUrl = normalizeExternalUrl(member.linkedin);
  const githubUrl = normalizeExternalUrl(member.github);
  const profileUrl = normalizeExternalUrl(member.profileLink);
  const primaryLink = linkedinUrl || profileUrl;
  const primaryLabel = linkedinUrl ? 'LinkedIn' : 'Profile';
  const avatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name || 'CL')}&background=111621&color=f6f9fe&size=512`;

  const portraitNode = (
    <div className="leader-portrait-frame spotlight-surface">
      <img
        src={member.avatar || avatarFallback}
        alt={member.name}
        loading="lazy"
        decoding="async"
        className="leader-portrait-img"
        onError={(e) => {
          if (e.currentTarget.src !== avatarFallback) {
            e.currentTarget.src = avatarFallback;
          }
        }}
      />
      {linkedinUrl && (
        <span className="leader-linkedin-corner" aria-hidden="true" title="View on LinkedIn">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
          </svg>
        </span>
      )}
    </div>
  );

  return (
    <article className={`leader-card ${featured ? 'leader-card--featured' : ''}`}>
      {primaryLink ? (
        <a
          href={primaryLink}
          target="_blank"
          rel="noopener noreferrer"
          className="leader-portrait-link"
          aria-label={`View ${member.name}'s profile on ${primaryLabel}`}
        >
          {portraitNode}
        </a>
      ) : (
        <div className="leader-portrait-link">{portraitNode}</div>
      )}

      <div className="leader-info">
        <h3 className="leader-name">
          {primaryLink ? (
            <a
              href={primaryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="leader-name-link"
              title={`${member.name} (${primaryLabel})`}
            >
              <span>{member.name}</span>
            </a>
          ) : (
            <span>{member.name}</span>
          )}
        </h3>

        {member.role && <div className="leader-role">{member.role}</div>}
        {member.department && <div className="leader-dept">{member.department}</div>}
        {member.bio && <p className="leader-bio">{member.bio}</p>}

        {(githubUrl || profileUrl) && (
          <div className="leader-social-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="leader-github-btn"
                title={`${member.name}'s GitHub Profile`}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
                <span>GitHub</span>
              </a>
            )}
            {profileUrl && (
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="leader-github-btn"
                title={`${member.name}'s Profile`}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                <span>Profile</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Members() {
  const [members, setMembers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageSEO({
      title: 'Members, Council & Domain Heads',
      description: 'Meet the executive council, domain heads, and faculty mentors guiding CodeLABS computing club at JMIT Radaur.',
      path: '/members'
    });

    let isMounted = true;
    getMembers('all')
      .then((res) => {
        if (isMounted && res) {
          const list = Array.isArray(res.data) ? res.data : (Array.isArray(res) ? res : (res.data?.members || []));
          setMembers(list || []);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch members:', err.message);
        if (isMounted) setMembers([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const filteredMembers = members.filter((m) => {
    const memberRoles = getMemberRoles(m);
    const roleKeys = memberRoles.map((r) => r.key);

    let matchesFilter = true;
    if (filter === 'exec') {
      matchesFilter = roleKeys.includes('exec');
    } else if (filter === 'head') {
      matchesFilter = roleKeys.includes('head');
    } else if (filter === 'mentor') {
      matchesFilter = roleKeys.includes('mentor');
    }

    const query = search.trim().toLowerCase();
    const matchesSearch = !query ||
      m.name?.toLowerCase().includes(query) ||
      m.role?.toLowerCase().includes(query) ||
      m.department?.toLowerCase().includes(query) ||
      m.domain?.toLowerCase().includes(query) ||
      m.bio?.toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  const execCount = members.filter((m) => getMemberRoles(m).some((r) => r.key === 'exec')).length;
  const headCount = members.filter((m) => getMemberRoles(m).some((r) => r.key === 'head')).length;
  const mentorCount = members.filter((m) => getMemberRoles(m).some((r) => r.key === 'mentor')).length;

  // Editorial section groupings for the unfiltered view: Executive Council at top, then Faculty Mentors
  const showGroupedSections = filter === 'all' && !search.trim();
  const execGroup = filteredMembers.filter((m) => getMemberRoles(m).some((r) => r.key === 'exec'));
  const mentorGroup = filteredMembers.filter((m) => {
    const keys = getMemberRoles(m).map((r) => r.key);
    return keys.includes('mentor') && !keys.includes('exec');
  });
  const headGroup = filteredMembers.filter((m) => {
    const keys = getMemberRoles(m).map((r) => r.key);
    return keys.includes('head') && !keys.includes('exec') && !keys.includes('mentor');
  });
  const coreGroup = filteredMembers.filter((m) => {
    const keys = getMemberRoles(m).map((r) => r.key);
    return !keys.includes('exec') && !keys.includes('mentor') && !keys.includes('head');
  });

  const groupedSections = [
    { key: 'exec', title: 'Executive Council', items: execGroup },
    { key: 'mentor', title: 'Faculty & Mentors', items: mentorGroup },
    { key: 'head', title: 'Domain Heads', items: headGroup },
    { key: 'member', title: 'Core Members', items: coreGroup }
  ].filter((sec) => sec.items.length > 0);

  return (
    <main>
      <header className="section" style={{ padding: '2.5rem 0 1rem', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)' }}>
              The people behind <span className="brand-wordmark" style={{ display: 'inline-flex', verticalAlign: 'baseline', transform: 'none' }}><span className="brand-code" style={{ fontSize: 'inherit' }}>Code</span><LabsLogoSvg style={{ height: '0.73em' }} /></span>
            </h1>
            <p className="section-lead mx-auto">
              Meet the faculty advisors, executive council, domain heads, and student engineers building the premier technical computing community at JMIT Radaur.
            </p>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '1.25rem', paddingBottom: '5rem' }}>
        <div className="container leadership-container">
          {/* Filter & Search Bar */}
          <div className="filter-bar">
            <div className="filter-btn-group">
              <button
                type="button"
                className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All Members ({members.length})
              </button>
              <button
                type="button"
                className={`filter-chip ${filter === 'exec' ? 'active' : ''}`}
                onClick={() => setFilter('exec')}
              >
                Executive Council ({execCount})
              </button>
              <button
                type="button"
                className={`filter-chip ${filter === 'mentor' ? 'active' : ''}`}
                onClick={() => setFilter('mentor')}
              >
                Faculty &amp; Mentors ({mentorCount})
              </button>
              <button
                type="button"
                className={`filter-chip ${filter === 'head' ? 'active' : ''}`}
                onClick={() => setFilter('head')}
              >
                Domain Heads ({headCount})
              </button>
            </div>

            <div className="search-box-brutal">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flexShrink: 0 }}
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="search-input-field"
                placeholder="Search by name, role, or branch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="leadership-sections" aria-busy="true" aria-label="Loading member profiles">
              <div className="leadership-band">
                <div className="leadership-band-head" style={{ borderTop: 'none', paddingTop: 0 }}>
                  <div className="skeleton-box" style={{ width: '210px', height: '28px', borderRadius: '6px' }} />
                </div>
                <div className="leadership-grid">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <article key={n} className="leader-card" style={{ pointerEvents: 'none' }}>
                      <div className="leader-portrait-frame" style={{ marginBottom: '1rem' }}>
                        <div
                          className="skeleton-box"
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: 0 }}
                        />
                      </div>
                      <div className="leader-info">
                        <div className="skeleton-box" style={{ width: '56%', height: '22px', marginBottom: '8px', borderRadius: '4px' }} />
                        <div className="skeleton-box" style={{ width: '78%', height: '14px', marginBottom: '6px', borderRadius: '4px' }} />
                        <div className="skeleton-box" style={{ width: '44%', height: '11px', marginBottom: '12px', borderRadius: '4px' }} />
                        <div className="skeleton-box" style={{ width: '100%', height: '13px', marginBottom: '6px', borderRadius: '4px' }} />
                        <div className="skeleton-box" style={{ width: '80%', height: '13px', marginBottom: '10px', borderRadius: '4px' }} />
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                          <div className="skeleton-box" style={{ width: '68px', height: '13px', borderRadius: '4px' }} />
                          <div className="skeleton-box" style={{ width: '62px', height: '13px', borderRadius: '4px' }} />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          ) : showGroupedSections ? (
            <div className="leadership-sections">
              {groupedSections.map((section) => {
                const isSingle = section.items.length === 1;
                return (
                  <section key={section.key} className="leadership-band">
                    <div className="leadership-band-head">
                      <h2 className="leadership-band-title">{section.title}</h2>
                      <span className="leadership-band-count">
                        {section.items.length} {section.items.length === 1 ? 'member' : 'members'}
                      </span>
                    </div>
                    <div className={isSingle ? 'leadership-grid-featured' : 'leadership-grid'}>
                      {section.items.map((member) => (
                        <MemberProfileCard key={member._id || member.name} member={member} featured={isSingle} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="leadership-grid">
              {filteredMembers.map((member) => (
                <MemberProfileCard key={member._id || member.name} member={member} />
              ))}
            </div>
          )}

          {!loading && filteredMembers.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-card)', border: 'var(--border-subtle)' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', color: 'var(--text-primary)', marginBottom: '0.45rem' }}>No members matched your filter</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>Try resetting your search query or selecting &ldquo;All Members&rdquo;.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
