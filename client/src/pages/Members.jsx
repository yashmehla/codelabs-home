import React, { useState, useEffect } from 'react';
import { getMembers } from '../services/api';

const DEFAULT_MEMBERS = [
  {
    _id: "1",
    name: "Dr. S. K. Sharma",
    role: "Faculty Mentor",
    badge: "FACULTY MENTOR",
    domain: "mentors",
    avatar: "/assets/avatars/faculty-mentor.png",
    bio: "Head of Mentorship & Academic Advisor for Computing Clubs at JMIT Radaur."
  },
  {
    _id: "2",
    name: "Prof. R. K. Verma",
    role: "Faculty Co-Mentor",
    badge: "CO-MENTOR",
    domain: "mentors",
    avatar: "/assets/avatars/faculty-co-mentor.png",
    bio: "Co-advisor specializing in Systems Architecture and Research."
  },
  {
    _id: "3",
    name: "Amanpreet Singh",
    role: "Student Convenor",
    badge: "CONVENOR",
    domain: "convenors",
    avatar: "/assets/avatars/convenor-amanpreet.png",
    bio: "Final year CSE. Leading club operations, curriculum strategy, and engineering hackathons."
  },
  {
    _id: "4",
    name: "Priya Sharma",
    role: "Student Co-Convenor",
    badge: "CO-CONVENOR",
    domain: "convenors",
    avatar: "/assets/avatars/co-convenor-priya.png",
    bio: "Third year CSE. Managing cross-domain project integrations and community engagement."
  },
  {
    _id: "5",
    name: "Rohan Gupta",
    role: "Domain Head • Development",
    badge: "HEAD • DEV",
    domain: "dev",
    avatar: "/assets/avatars/head-development.png",
    bio: "Fullstack Architect. MERN stack, Next.js, and Java Spring Boot microservices lead."
  },
  {
    _id: "6",
    name: "Sneha Patel",
    role: "Domain Head • AI & Machine Learning",
    badge: "HEAD • AI/ML",
    domain: "ai",
    avatar: "/assets/avatars/head-ai.png",
    bio: "AI Research Lead. Specializing in PyTorch, Computer Vision, and NLP transformer architectures."
  },
  {
    _id: "7",
    name: "Vikram Malhotra",
    role: "Domain Head • Technical (DSA & CP)",
    badge: "HEAD • DSA",
    domain: "dsa",
    avatar: "/assets/avatars/head-dsa.png",
    bio: "Candidate Master on Codeforces. Leading Algorithmic Problem Solving & Competitive Programming sprints."
  }
];

export default function Members() {
  const [filter, setFilter] = useState('all');
  const [members, setMembers] = useState(DEFAULT_MEMBERS);

  useEffect(() => {
    getMembers('all')
      .then(res => {
        if (res?.data && res.data.length > 0) {
          setMembers(res.data);
        }
      })
      .catch(() => {
        console.log('Using default member roster (Offline/Fallback)');
      });
  }, []);

  const filteredMembers = filter === 'all' 
    ? members 
    : members.filter(m => m.domain === filter);

  return (
    <main className="section" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="section-head">
          <div className="section-eyebrow">LEADERSHIP &amp; SQUAD</div>
          <h1 className="section-title">Club Leadership &amp; Members</h1>
          <p className="section-lead">
            Meet the faculty advisors, student convenors, and domain leads steering the CodeLABS engineering vision at JMIT Radaur.
          </p>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2.5rem', justifyContent: 'center' }}>
          {[
            { id: 'all', label: 'All Roles' },
            { id: 'mentors', label: 'Mentors' },
            { id: 'convenors', label: 'Convenors' },
            { id: 'dev', label: 'Head • Dev' },
            { id: 'ai', label: 'Head • AI/ML' },
            { id: 'dsa', label: 'Head • DSA' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`filter-btn ${filter === tab.id ? 'active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Member Cards Grid */}
        <div className="members-grid">
          {filteredMembers.map(m => (
            <div key={m._id || m.name} className="member-card">
              <div className="member-avatar-box">
                <img 
                  src={m.avatar || '/assets/logo.png'} 
                  alt={m.name} 
                  className="member-avatar-img"
                  onError={(e) => { e.target.src = '/assets/logo.png'; }}
                />
              </div>
              <div className="member-info">
                <span className="member-badge">{m.badge || 'MEMBER'}</span>
                <h3 className="member-name">{m.name}</h3>
                <div className="member-role">{m.role}</div>
                {m.bio && <p className="member-bio">{m.bio}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
