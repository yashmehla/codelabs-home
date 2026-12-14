import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getArticles } from '../services/api';
import { setPageSEO } from '../utils/seo';


export const getArticleTag = (article) => {
  if (!article) return 'ANNOUNCEMENT';
  if (article.category && String(article.category).trim()) {
    return String(article.category).trim().toUpperCase();
  }
  if (article.tags && Array.isArray(article.tags) && article.tags.length > 0) {
    const valid = article.tags.find(t => t && String(t).trim() !== '');
    if (valid) return String(valid).trim().toUpperCase();
  }
  if (typeof article.tags === 'string' && article.tags.trim()) {
    return String(article.tags.split(',')[0].trim()).toUpperCase();
  }
  if (article.tag && String(article.tag).trim()) {
    return String(article.tag).trim().toUpperCase();
  }
  return 'ANNOUNCEMENT';
};

function NewsGridSkeleton({ count = 6 }) {
  return (
    <div className="news-grid" aria-busy="true" aria-label="Loading news articles">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card">
          {/* Cover image skeleton */}
          <div className="skeleton-box" style={{ width: '100%', height: '185px', borderRadius: 0 }} />

          <div style={{ padding: '1.65rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {/* Date & Author skeleton */}
            <div className="skeleton-box" style={{ width: '140px', height: '14px', marginBottom: '0.25rem' }} />

            {/* Title skeleton */}
            <div className="skeleton-box" style={{ width: '95%', height: '24px' }} />
            <div className="skeleton-box" style={{ width: '70%', height: '24px', marginBottom: '0.5rem' }} />

            {/* Summary skeleton */}
            <div className="skeleton-box" style={{ width: '100%', height: '16px' }} />
            <div className="skeleton-box" style={{ width: '85%', height: '16px' }} />
          </div>

          <div style={{ padding: '0.95rem 1.65rem', borderTop: 'var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="skeleton-box" style={{ width: '90px', height: '14px' }} />
            <div className="skeleton-box" style={{ width: '16px', height: '14px' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function NewsIndex() {
  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageSEO({
      title: 'Official Newsroom & Announcements',
      description: 'Latest official notices, engineering updates, cohort roadmaps, and intake announcements from CodeLABS JMIT Radaur.',
      path: '/news'
    });

    let isMounted = true;
    setLoading(true);
    getArticles(page, 6)
      .then(res => {
        if (isMounted) {
          if (res && res.data) {
            if (Array.isArray(res.data)) {
              setArticles(res.data);
            } else if (res.data.articles && Array.isArray(res.data.articles)) {
              setArticles(res.data.articles);
              if (res.data.totalPages) setTotalPages(res.data.totalPages);
            } else {
              setArticles([]);
            }
          } else {
            setArticles([]);
          }
        }
      })
      .catch(err => {
        console.warn('Failed to load articles from API:', err.message);
        if (isMounted) setArticles([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [page]);

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <main>
      {/* News Claude Header */}
      <header className="section" style={{ padding: '2.25rem 0 0.85rem', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)' }}>
              Dispatches &amp; technical articles
            </h1>
            <p className="section-lead mx-auto">
              Announcements, engineering deep-dives, and cohort roadmaps from the student leaders and mentors of CodeLABS at JMIT Radaur.
            </p>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '0.5rem' }}>
        <div className="container">
          {loading ? (
            <NewsGridSkeleton count={6} />
          ) : articles.length > 0 ? (
            <>
              <div className="news-grid">
                {articles.map((article) => {
                  const articleLink = `/news/${article.slug || article.customId || article._id}`;
                  const displayTag = getArticleTag(article);

                  return (
                    <Link to={articleLink} key={article._id || article.customId} className="news-card spotlight-surface">
                      <div className="news-img-box">
                        <img
                          src={article.image || article.coverImage || "/assets/banner.png"}
                          alt=""
                          aria-hidden="true"
                          className="news-img-backdrop"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                        <img 
                          src={article.image || article.coverImage || "/assets/banner.png"} 
                          alt={article.title} 
                          className="news-img"
                          onError={(e) => {
                            e.target.src = "/assets/banner.png";
                          }}
                        />
                      </div>

                      <div className="news-card-body">
                        <div className="news-meta-row">
                          <span className="news-inline-tag">{displayTag}</span>
                          <span className="news-date">
                            {formatDate(article.date || article.createdAt)} • {article.author || 'CodeLABS Lead'}
                          </span>
                        </div>
                        <h2 className="news-title">{article.title}</h2>
                        <p className="news-snippet">{article.summary}</p>
                      </div>

                      <div className="news-card-foot">
                        <span>Read Dispatch</span>
                        <span>&rarr;</span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '3rem' }}>
                  <button 
                    type="button" 
                    className="btn-outline btn-sm"
                    onClick={() => setPage(p => Math.max(p - 1, 1))}
                    disabled={page <= 1}
                    style={{ opacity: page <= 1 ? 0.4 : 1 }}
                  >
                    &larr; Prev
                  </button>
                  <span className="mono text-muted" style={{ display: 'inline-flex', alignItems: 'center', padding: '0 0.85rem', fontSize: '0.85rem' }}>
                    Page {page} of {totalPages}
                  </span>
                  <button 
                    type="button" 
                    className="btn-outline btn-sm"
                    onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                    disabled={page >= totalPages}
                    style={{ opacity: page >= totalPages ? 0.4 : 1 }}
                  >
                    Next &rarr;
                  </button>
                </div>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '4.5rem 1rem', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card)', background: 'var(--bg-card)' }}>
              <p style={{ fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.4rem', fontWeight: 500 }}>
                No dispatches published yet
              </p>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Official notices and engineering articles will appear here once published.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
