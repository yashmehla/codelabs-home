import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getArticles } from '../services/api';

const DEFAULT_ARTICLES = [
  {
    _id: "article_launch_2026",
    customId: "article_launch_2026",
    title: "CodeLABS Founded at JMIT Radaur: Empowering Future Engineers in AI, Development, and Algorithms",
    content: "The Department of Computer Science & Engineering at Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, is proud to announce the establishment of CodeLABS.",
    date: "2026-08-20T10:00:00Z",
    image: ""
  },
  {
    _id: "article_fall_intakes_2026",
    customId: "article_fall_intakes_2026",
    title: "Fall 2026 Cohort Intakes: Application Timeline and Screening Details Announced",
    content: "CodeLABS has officially released the registration roadmap and screening schedule for the upcoming Fall 2026 intake cycle across all engineering branches at JMIT Radaur.",
    date: "2026-08-25T14:30:00Z",
    image: ""
  },
  {
    _id: "article_workshop_preview",
    customId: "article_workshop_preview",
    title: "Upcoming Technical Workshop Series: Fullstack Architecture with React, Spring Boot, and PyTorch",
    content: "Ahead of the Fall 2026 cohort kickoff, the CodeLABS domain heads have finalized the curriculum outline for the upcoming hands-on workshop series.",
    date: "2026-08-28T11:15:00Z",
    image: ""
  }
];

export default function NewsIndex() {
  const [articles, setArticles] = useState(DEFAULT_ARTICLES);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    getArticles(page, search, 9)
      .then(res => {
        if (res?.data && res.data.length > 0) {
          setArticles(res.data);
          setTotalPages(res.pagination?.pages || 1);
        }
      })
      .catch(() => {
        console.log('Using default dispatches feed');
      });
  }, [page, search]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'August 2026';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  return (
    <main className="section" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="section-head" style={{ marginBottom: '2rem' }}>
          <div>
            <div className="section-eyebrow">OFFICIAL DISPATCHES • JMIT RADAUR</div>
            <h1 className="section-title">CodeLABS Newsroom</h1>
            <p className="section-lead">
              Official announcements, technical articles, and updates from CodeLABS at JMIT Radaur.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="filter-bar" style={{ marginBottom: '2rem' }}>
          <div className="search-box-brutal" style={{ flex: 1, maxWidth: '100%' }}>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
              SEARCH DISPATCHES:
            </span>
            <input
              type="text"
              className="search-input-field"
              placeholder="Search articles by headline or topic..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* News Grid */}
        {articles.length === 0 ? (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '3rem 1.5rem', textAlign: 'center', boxShadow: 'var(--shadow-black)' }}>
            <div className="mono text-accent" style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.5rem' }}>STATUS &bull; NO MATCHES</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>No Dispatches Found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Try adjusting your search keywords.</p>
          </div>
        ) : (
          <div className="news-grid">
            {articles.map(art => {
              const cleanSnippet = (art.content || '').replace(/<[^>]*>/g, ' ').trim();
              const snippet = cleanSnippet.length > 110 ? cleanSnippet.slice(0, 110) + '...' : cleanSnippet;
              const hasImg = Boolean(art.image && (art.image.startsWith('data:') || art.image.startsWith('http') || art.image.includes('/')));
              const linkId = art.customId || art._id;

              return (
                <Link to={`/news/${encodeURIComponent(linkId)}`} key={linkId} className="news-card">
                  <div className="news-img-box">
                    {hasImg ? (
                      <img src={art.image} alt={art.title} className="news-img" loading="lazy" />
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <img src="/assets/logo.png" alt="CodeLABS" style={{ height: '48px', width: 'auto', opacity: 0.8 }} />
                        <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>CODELABS DISPATCH</span>
                      </div>
                    )}
                    <span className="news-badge-ribbon">DISPATCH</span>
                  </div>
                  <div className="news-card-body">
                    <div className="news-date">{formatDate(art.date)}</div>
                    <h3 className="news-title">{art.title || 'Untitled Article'}</h3>
                    <p className="news-snippet">{snippet}</p>
                  </div>
                  <div className="news-card-foot">
                    <span>Read Full Article</span>
                    <span>&rarr;</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination-bar">
            <button 
              className={`pg-btn ${page <= 1 ? 'disabled' : ''}`}
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              &larr; Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                className={`pg-btn ${p === page ? 'active' : ''}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
            <button 
              className={`pg-btn ${page >= totalPages ? 'disabled' : ''}`}
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next &rarr;
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
