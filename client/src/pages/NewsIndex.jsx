import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getArticles } from '../services/api';

export default function NewsIndex() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchArticlesFromDB = () => {
    setLoading(true);
    setError(null);
    getArticles(page, search, 9)
      .then(res => {
        if (res && res.data) {
          setArticles(res.data);
          setTotalPages(res.pagination?.pages || 1);
        } else {
          setArticles([]);
        }
      })
      .catch(err => {
        console.error('MongoDB Atlas fetch error:', err);
        setError('Could not connect to MongoDB database. Please ensure MONGODB_URI is configured in Vercel and your cluster IP is whitelisted (0.0.0.0/0).');
        setArticles([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchArticlesFromDB();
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
              Official announcements, technical articles, and updates live from the MongoDB database.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="filter-bar" style={{ marginBottom: '2rem' }}>
          <div className="search-box-brutal" style={{ flex: 1, maxWidth: '100%' }}>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>
              SEARCH DATABASE:
            </span>
            <input
              type="text"
              className="search-input-field"
              placeholder="Search articles by headline or topic in MongoDB..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '3rem 1.5rem', textAlign: 'center', boxShadow: 'var(--shadow-black)' }}>
            <div className="mono text-accent" style={{ fontSize: '0.9rem', fontWeight: 800 }}>
              CONNECTING TO MONGODB ATLAS &bull; FETCHING DISPATCHES...
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div style={{ background: 'rgba(215, 56, 59, 0.12)', border: '1px solid var(--accent-red)', padding: '2.5rem 1.5rem', textAlign: 'center', boxShadow: 'var(--shadow-black)' }}>
            <div className="mono text-accent" style={{ fontSize: '0.85rem', fontWeight: 900, marginBottom: '0.5rem' }}>DATABASE CONNECTION NOTICE</div>
            <p style={{ color: '#ffffff', fontSize: '0.9rem', maxWidth: '650px', margin: '0 auto 1.25rem' }}>{error}</p>
            <Link to="/news/admin" className="btn-brutal btn-sm">Open Admin Panel to Post to DB &rarr;</Link>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && articles.length === 0 && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '3rem 1.5rem', textAlign: 'center', boxShadow: 'var(--shadow-black)' }}>
            <div className="mono text-accent" style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.5rem' }}>STATUS &bull; NO ARTICLES IN MONGODB</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>Database Collection is Empty</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              No articles found matching your query in the MongoDB database. Publish your first article from the Admin Portal.
            </p>
            <Link to="/news/admin" className="btn-brutal btn-sm">Create First Article &rarr;</Link>
          </div>
        )}

        {/* News Grid from MongoDB */}
        {!loading && !error && articles.length > 0 && (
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
        {!loading && totalPages > 1 && (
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
