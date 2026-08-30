import React, { useState } from 'react';

const membersData = [
  {
    id: 'FACULTY',
    name: 'Dr. S. K. Sharma',
    avatar: '/assets/avatars/dr_sk_sharma.png',
    tier: 'mentor',
    badgeLabel: 'MENTOR',
    position: 'Faculty Mentor',
    domain: 'mentor',
    domainName: 'Faculty Advisory Board',
    department: 'Department of CSE, JMIT Radaur',
    bio: 'Guiding club initiatives, curriculum development, and industry alignment.',
    skills: ['Software Engineering', 'AI Systems', 'Algorithm Design'],
    github: 'https://github.com/codelabs-club',
    linkedin: 'https://linkedin.com'
  },
  {
    id: 'EXEC-01',
    name: 'Aarav Sharma',
    avatar: '/assets/avatars/aarav_sharma.png',
    tier: 'convenor',
    badgeLabel: 'CONVENOR',
    position: 'Convenor',
    domain: 'ai_ml',
    domainName: 'AI & Machine Learning Track',
    department: 'CSE • Batch of 2027',
    bio: 'Coordinates overall club operations, technical tracks, and campus hackathons.',
    skills: ['Python', 'PyTorch', 'Computer Vision', 'Deep Learning'],
    github: 'https://github.com/codelabs-club',
    linkedin: 'https://linkedin.com'
  },
  {
    id: 'EXEC-02',
    name: 'Priya Verma',
    avatar: '/assets/avatars/priya_verma.png',
    tier: 'co_convenor',
    badgeLabel: 'CO-CONVENOR',
    position: 'Co-Convenor',
    domain: 'dev',
    domainName: 'Development Track',
    department: 'CSE • Batch of 2027',
    bio: 'Co-directs software projects, development bootcamps, and member mentorship.',
    skills: ['Next.js', 'Node.js', 'Java Spring Boot', 'PostgreSQL', 'Docker'],
    github: 'https://github.com/codelabs-club',
    linkedin: 'https://linkedin.com'
  },
  {
    id: 'LEAD-01',
    name: 'Rohan Gupta',
    avatar: '/assets/avatars/rohan_gupta.png',
    tier: 'head',
    badgeLabel: 'HEAD • DSA',
    position: 'Head • Technical & DSA',
    domain: 'tech_dsa',
    domainName: 'Technical Track (DSA in C++ and Java)',
    department: 'CSE • Batch of 2027',
    bio: 'Directs algorithm training, LeetCode sprints, and contest strategies.',
    skills: ['C++', 'Java DSA', 'Dynamic Programming', 'Graph Theory', 'LeetCode'],
    github: 'https://github.com/codelabs-club',
    linkedin: 'https://linkedin.com'
  },
  {
    id: 'LEAD-02',
    name: 'Sneha Patel',
    avatar: '/assets/avatars/sneha_patel.png',
    tier: 'head',
    badgeLabel: 'HEAD • AI/ML',
    position: 'Head • AI & Machine Learning',
    domain: 'ai_ml',
    domainName: 'AI & Machine Learning Track',
    department: 'CSE • Batch of 2028',
    bio: 'Conducts deep learning workshops, Kaggle sessions, and NLP model training.',
    skills: ['Python', 'TensorFlow', 'NLP', 'Data Science', 'Hugging Face'],
    github: 'https://github.com/codelabs-club',
    linkedin: 'https://linkedin.com'
  },
  {
    id: 'HEAD-03',
    name: 'Vikram Mehta',
    avatar: '/assets/avatars/vikram_mehta.png',
    tier: 'head',
    badgeLabel: 'HEAD • DEV',
    position: 'Head • Web & Enterprise Development',
    domain: 'dev',
    domainName: 'Development Track (MERN & Java)',
    department: 'CSE • Batch of 2028',
    bio: 'Mentors developers in MERN architecture and enterprise Spring Boot REST APIs.',
    skills: ['React', 'Java', 'Spring Boot', 'REST APIs', 'MySQL'],
    github: 'https://github.com/codelabs-club',
    linkedin: 'https://linkedin.com'
  },
  {
    id: 'HEAD-04',
    name: 'Kabir Singh',
    avatar: '/assets/avatars/kabir_singh.png',
    tier: 'head',
    badgeLabel: 'HEAD • CP',
    position: 'Head • Competitive Programming',
    domain: 'tech_dsa',
    domainName: 'Technical & DSA Track',
    department: 'CSE • Batch of 2028',
    bio: 'Organizes weekly peer contests on Codeforces and algorithmic mock interviews.',
    skills: ['C++20', 'Java', 'Codeforces', 'Algorithms', 'Bit Manipulation'],
    github: 'https://github.com/codelabs-club',
    linkedin: 'https://linkedin.com'
  }
];

export default function Members() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredMembers = membersData.filter(m => {
    const matchesDomain = activeFilter === 'all' || 
      m.domain === activeFilter || 
      (activeFilter === 'convenor' && (m.tier === 'convenor' || m.tier === 'co_convenor')) ||
      (activeFilter === 'head' && m.tier === 'head') ||
      (activeFilter === 'mentor' && m.tier === 'mentor');
      
    const query = search.toLowerCase().trim();
    const matchesQuery = query === '' || 
      m.name.toLowerCase().includes(query) || 
      m.position.toLowerCase().includes(query) || 
      m.badgeLabel.toLowerCase().includes(query) ||
      m.skills.some(s => s.toLowerCase().includes(query));

    return matchesDomain && matchesQuery;
  });

  return (
    <main className="section" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="section-head" style={{ marginBottom: '1.5rem' }}>
          <div className="section-eyebrow">CLUB ROSTER &amp; POSITIONS</div>
          <h1 className="section-title">Leadership &amp; Domain Heads</h1>
          <p className="section-lead">
            Meet the mentors, convenors, co-convenors, and domain heads guiding CodeLABS initiatives at JMIT Radaur.
          </p>
        </div>

        {/* Filter & Search Toolbar (Compact Chips) */}
        <div className="filter-bar">
          <div className="filter-btn-group">
            {[
              { id: 'all', label: 'All' },
              { id: 'convenor', label: 'Convenors' },
              { id: 'head', label: 'Domain Heads' },
              { id: 'mentor', label: 'Mentors' },
              { id: 'ai_ml', label: 'AI / ML' },
              { id: 'dev', label: 'Development' },
              { id: 'tech_dsa', label: 'Technical / DSA' }
            ].map(tab => (
              <button
                key={tab.id}
                className={`filter-chip ${activeFilter === tab.id ? 'active' : ''}`}
                onClick={() => setActiveFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="search-box-brutal">
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>SEARCH:</span>
            <input
              type="text"
              className="search-input-field"
              placeholder="Search by name, role, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        {/* Dynamic Members Grid */}
        <div className="members-roster-grid">
          {filteredMembers.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', border: '1px solid var(--border-bold)', gridColumn: '1/-1', background: 'var(--bg-card)' }}>
              No club members found matching current filter parameters
            </div>
          ) : (
            filteredMembers.map(member => {
              const tierClass = member.tier === 'mentor' ? 'badge-mentor' : (member.tier === 'convenor' || member.tier === 'co_convenor' ? 'badge-exec' : 'badge-lead');
              return (
                <div key={member.id} className="member-pass-card" data-domain={member.domain}>
                  <div className="member-pass-top">
                    <span className={`member-tier-badge ${tierClass}`}>{member.badgeLabel}</span>
                    <span className="mono text-muted" style={{ fontSize: '0.65rem', fontWeight: 700 }}>{member.id}</span>
                  </div>

                  <div className="member-pass-profile">
                    <div className="member-avatar-box">
                      <img 
                        src={member.avatar} 
                        alt={member.name} 
                        className="member-avatar-img" 
                        loading="lazy"
                        onError={(e) => { e.target.src = '/assets/logo.png'; }}
                      />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="member-pass-name">{member.name}</div>
                      <div className="member-pass-role">{member.domainName}</div>
                      <div className="member-dept-text">{member.department}</div>
                    </div>
                  </div>

                  <div className="member-pass-body">
                    <p className="member-bio-text">{member.bio}</p>
                    <div className="matrix-pills">
                      {member.skills.map(s => (
                        <span key={s} className="matrix-pill">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="member-pass-foot">
                    <a href={member.github} target="_blank" rel="noopener noreferrer">GitHub &rarr;</a>
                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn &rarr;</a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
