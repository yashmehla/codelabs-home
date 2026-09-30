import React, { useState, useEffect } from 'react';
import { getMembers } from '../services/api';
import { setPageSEO } from '../utils/seo';

const DEFAULT_MEMBERS = [
  {
    _id: "m1",
    name: "Er. Kamal Gupta",
    role: "Club Faculty Mentor",
    department: "Department of Computer Science & Engineering",
    tier: "mentor",
    tiers: ["mentor"],
    domain: "Faculty Mentorship",
    bio: "Guiding the institutional vision, faculty mentorship, and academic excellence for CodeLABS at JMIT Radaur.",
    linkedin: "https://www.linkedin.com/in/kamalgupta123/",
    avatar: "/assets/kamal-gupta.png"
  },
  {
    _id: "m2",
    name: "Sourav Dhiman",
    role: "President, Co-Founder & Head of Domain: Full Stack",
    department: "B.Tech CSE • 3rd Year",
    tier: "exec",
    tiers: ["exec", "head"],
    domain: "Full Stack Development",
    bio: "Architecting fullstack enterprise systems and distributed engineering curricula. Leading the Fullstack Development track.",
    github: "https://github.com/xevesklabs",
    avatar: "/assets/sourav-dhiman.png"
  },
  {
    _id: "m3",
    name: "Yash Mehla",
    role: "Vice-President, Co-Founder & Head of Domain: AI/ML",
    department: "B.Tech CSE • 2nd Year",
    tier: "exec",
    tiers: ["exec", "head"],
    domain: "AI & Machine Learning",
    bio: "Leading machine learning research, neural architectures, and edge computer vision pipelines for student cohorts.",
    github: "https://github.com/yashmehla",
    linkedin: "https://www.linkedin.com/in/mehla/",
    avatar: "/assets/yash-mehla.png"
  },
  {
    _id: "m4",
    name: "Arush Panjeta",
    role: "Secretary",
    department: "B.Tech CSE • 2nd Year",
    tier: "exec",
    tiers: ["exec"],
    domain: "Executive Operations",
    bio: "Coordinating club administration, cohort operations, speaker sessions, and inter-domain communications.",
    linkedin: "https://www.linkedin.com/in/arush-panjeta-6494bb379/",
    avatar: "/assets/arush-panjeta.png"
  },
  {
    _id: "m5",
    name: "Vriddhi Sharma",
    role: "Spokesperson",
    department: "B.Tech CSE • 3rd Year",
    tier: "exec",
    tiers: ["exec"],
    domain: "Public Relations",
    bio: "Official spokesperson for CodeLABS. Leading public communications, media relations, and student outreach at JMIT Radaur.",
    linkedin: "https://www.linkedin.com/in/vriddhi-sharma-2917a12b9/",
    avatar: "/assets/vriddhi-sharma.png"
  },
  {
    _id: "m6",
    name: "Udayveer Hora",
    role: "Head of Domain: Technical DSA & CP",
    department: "B.Tech CSE • 2nd Year",
    tier: "head",
    tiers: ["head"],
    domain: "Data Structures & Algorithms",
    bio: "Directing competitive programming sprints, algorithmic workshops, and weekly timed contests on LeetCode and Codeforces.",
    github: "https://github.com/udayveerhora",
    linkedin: "https://www.linkedin.com/in/udayveer-hora-06a210358/",
    avatar: "/assets/udayveer-hora.png"
  }
];

/**
 * Derives all roles for a member (allows one member to be in Executive Council AND a Domain Head)
 */
export function getMemberRoles(m) {
  const roles = [];
  const text = `${m.role || ''} ${m.tier || ''} ${m.domain || ''}`.toLowerCase();
  const tiers = Array.isArray(m.tiers) ? m.tiers : [];

  // 1. Faculty Advisor / Mentor
  if (m.tier === 'mentor' || tiers.includes('mentor') || text.includes('mentor') || text.includes('advisor')) {
    roles.push({ key: 'mentor', label: 'Faculty Mentor', color: '#38bdf8' });
  }

  // 2. Executive Council
  if (
    m.tier === 'exec' ||
    tiers.includes('exec') ||
    text.includes('president') ||
    text.includes('secretary') ||
    text.includes('spokesperson') ||
    text.includes('co-founder') ||
    text.includes('founder') ||
    text.includes('executive')
  ) {
    roles.push({ key: 'exec', label: 'Executive Council', color: '#d97757' });
  }

  // 3. Domain Head
  if (
    m.tier === 'lead' ||
    m.tier === 'head' ||
    tiers.includes('lead') ||
    tiers.includes('head') ||
    text.includes('head of domain') ||
    text.includes('domain head') ||
    text.includes('head:') ||
    text.includes('head :') ||
    (text.includes('lead') && !text.includes('leadership'))
  ) {
    let domainSpecific = 'Domain Head';
    if (text.includes('ai') || text.includes('ml')) {
      domainSpecific = 'Domain Head • AI & ML';
    } else if (text.includes('full stack') || text.includes('fullstack') || text.includes('web')) {
      domainSpecific = 'Domain Head • Full Stack';
    } else if (text.includes('dsa') || text.includes('cp') || text.includes('technical')) {
      domainSpecific = 'Domain Head • DSA & CP';
    }

    roles.push({ key: 'head', label: domainSpecific, color: '#e0a96d' });
  }

  // Fallback
  if (roles.length === 0) {
    roles.push({ key: 'member', label: 'Core Member', color: '#b0aea5' });
  }

  return roles;
}

export default function Members() {
  const [members, setMembers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageSEO({
      title: 'Members, Leadership & Domain Heads',
      description: 'Meet the executive council, domain heads, and faculty mentors guiding CodeLABS computing club at JMIT Radaur.',
      path: '/members'
    });

    let isMounted = true;
    getMembers('all')
      .then(res => {
        if (isMounted && res) {
          const list = Array.isArray(res.data) ? res.data : (Array.isArray(res) ? res : (res.data?.members || []));
          if (list && list.length > 0) {
            setMembers(list);
          } else {
            setMembers(DEFAULT_MEMBERS);
          }
        }
      })
      .catch(err => {
        console.warn('Using fallback member roster:', err.message);
        if (isMounted) setMembers(DEFAULT_MEMBERS);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  // Multi-role filtering logic
  const filteredMembers = members.filter(m => {
    const memberRoles = getMemberRoles(m);
    const roleKeys = memberRoles.map(r => r.key);

    let matchesFilter = true;
    if (filter === 'exec') {
      matchesFilter = roleKeys.includes('exec');
    } else if (filter === 'head') {
      matchesFilter = roleKeys.includes('head');
    } else if (filter === 'mentor') {
      matchesFilter = roleKeys.includes('mentor');
    } else if (filter === 'ai') {
      const text = `${m.role || ''} ${m.domain || ''} ${m.bio || ''}`.toLowerCase();
      matchesFilter = text.includes('ai') || text.includes('ml') || text.includes('machine learning');
    } else if (filter === 'dev') {
      const text = `${m.role || ''} ${m.domain || ''} ${m.bio || ''}`.toLowerCase();
      matchesFilter = text.includes('full stack') || text.includes('fullstack') || text.includes('web');
    } else if (filter === 'dsa') {
      const text = `${m.role || ''} ${m.domain || ''} ${m.bio || ''}`.toLowerCase();
      matchesFilter = text.includes('dsa') || text.includes('cp') || text.includes('algorithm');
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

  // Calculate counts
  const execCount = members.filter(m => getMemberRoles(m).some(r => r.key === 'exec')).length;
  const headCount = members.filter(m => getMemberRoles(m).some(r => r.key === 'head')).length;
  const mentorCount = members.filter(m => getMemberRoles(m).some(r => r.key === 'mentor')).length;

  return (
    <main>
      {/* Members Claude Header */}
      <header className="section" style={{ padding: '4.5rem 0 2rem', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <span className="section-eyebrow">LEADERSHIP &amp; ROSTER</span>
            <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)' }}>
              The people behind <span className="brand-wordmark" style={{ display: 'inline-flex', verticalAlign: 'baseline', transform: 'none' }}><span className="brand-code" style={{ fontSize: 'inherit' }}>Code</span><span className="brand-labs" style={{ fontSize: 'inherit' }}>LABS</span></span>
            </h1>
            <p className="section-lead mx-auto">
              Meet the faculty advisors, executive council, domain heads, and student engineers building the premier technical computing community at JMIT Radaur.
            </p>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '1.5rem', paddingBottom: '4.5rem' }}>
        <div className="container">
          {/* Filter and Search Bar */}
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
                className={`filter-chip ${filter === 'head' ? 'active' : ''}`}
                onClick={() => setFilter('head')}
              >
                Domain Heads ({headCount})
              </button>
              <button 
                type="button"
                className={`filter-chip ${filter === 'mentor' ? 'active' : ''}`}
                onClick={() => setFilter('mentor')}
              >
                Faculty &amp; Mentors ({mentorCount})
              </button>
            </div>

            {/* Clean Search Input with Minimalist SVG Icon */}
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
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* State: Loading Shimmer Skeleton Cards */}
          {loading ? (
            <div className="members-roster-grid">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <article key={n} className="member-pass-card" style={{ pointerEvents: 'none' }}>
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div className="skeleton-box-light" style={{ width: '54px', height: '54px', borderRadius: 'var(--radius-pill)', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="skeleton-box-light" style={{ width: '60%', height: '18px', marginBottom: '6px', borderRadius: '4px' }} />
                      <div className="skeleton-box-light" style={{ width: '85%', height: '13px', borderRadius: '3px' }} />
                    </div>
                  </div>
                  <div className="skeleton-box-light" style={{ width: '100%', height: '14px', marginBottom: '6px', borderRadius: '3px' }} />
                  <div className="skeleton-box-light" style={{ width: '92%', height: '14px', marginBottom: '1.5rem', borderRadius: '3px' }} />
                  <div style={{ display: 'flex', gap: '0.65rem' }}>
                    <div className="skeleton-box-light" style={{ width: '75px', height: '28px', borderRadius: 'var(--radius-pill)' }} />
                    <div className="skeleton-box-light" style={{ width: '80px', height: '28px', borderRadius: 'var(--radius-pill)' }} />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            /* Members Roster Grid */
            <div className="members-roster-grid">
              {filteredMembers.map((member) => {
                const roles = getMemberRoles(member);
                return (
                  <article key={member._id} className="member-pass-card">
                    <div className="member-pass-profile">
                      <div className="member-avatar-box">
                        <img 
                          src={member.avatar || "/assets/avatar-placeholder.png"} 
                          alt={member.name} 
                          className="member-avatar-img"
                          onError={(e) => {
                            e.target.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(member.name) + "&background=1e1e1c&color=faf9f5";
                          }}
                        />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h2 className="member-pass-name">{member.name}</h2>
                        <div className="member-pass-role">{member.role}</div>
                        <div className="member-dept-text">{member.department}</div>
                        
                        {/* Multi-role Tags */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.45rem' }}>
                          {roles.map((r, i) => (
                            <span 
                              key={i} 
                              style={{ 
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontSize: '0.64rem',
                                fontWeight: 600,
                                padding: '0.12rem 0.45rem',
                                borderRadius: 'var(--radius-pill)',
                                background: '#f5f2eb',
                                color: '#2c2b29',
                                border: '1px solid rgba(0,0,0,0.1)'
                              }}
                            >
                              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: r.color }}></span>
                              {r.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="member-pass-body">
                      <p className="member-bio-text">{member.bio}</p>
                    </div>

                    <div className="member-pass-foot">
                      {member.github && (
                        <a 
                          href={member.github} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="member-link-btn"
                          title={`${member.name}'s GitHub Profile`}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                          </svg>
                          <span>GitHub</span>
                        </a>
                      )}
                      {member.linkedin && (
                        <a 
                          href={member.linkedin} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="member-link-btn"
                          title={`${member.name}'s LinkedIn Profile`}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                            <rect x="2" y="9" width="4" height="12"></rect>
                            <circle cx="4" cy="4" r="2"></circle>
                          </svg>
                          <span>LinkedIn</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && filteredMembers.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-card)', border: 'var(--border-subtle)' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', color: '#faf9f5', marginBottom: '0.45rem' }}>No members matched your filter</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>Try resetting your search query or selecting "All Members".</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

