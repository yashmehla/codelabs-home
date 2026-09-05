import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getArticles } from '../services/api';

const FALLBACK_ARTICLES = [
  {
    _id: "news-01",
    title: "CodeLABS Official Launch: Establishing JMIT's Premier Technical & Computing Club",
    slug: "codelabs-official-launch-august-2026",
    summary: "Founded in August 2026, CodeLABS unites students across AI & Machine Learning, Fullstack MERN & Java, and Data Structures & Algorithms.",
    category: "ANNOUNCEMENT",
    coverImage: "/assets/banner.png",
    author: "Executive Council",
    createdAt: "2026-08-20T10:00:00.000Z"
  },
  {
    _id: "news-02",
    title: "Fall 2026 Intake Roadmap: What Every Applicant Needs to Know",
    slug: "fall-2026-intake-roadmap",
    summary: "Complete guide to domain selection, screening timelines, and interview preparation for 1st, 2nd, and 3rd year engineering students at JMIT.",
    category: "RECRUITMENT",
    coverImage: "/assets/banner.png",
    author: "Applications Team",
    createdAt: "2026-08-24T14:30:00.000Z"
  },
  {
    _id: "news-03",
    title: "Why Modern Software Engineers Need Both Fullstack & Algorithmic Rigor",
    slug: "fullstack-and-algorithmic-rigor-guide",
    summary: "An exploration into why CodeLABS pairs practical MERN/Spring Boot development with competitive C++ and Java algorithmic sprints.",
    category: "ENGINEERING",
    coverImage: "/assets/banner.png",
    author: "Technical Mentors",
    createdAt: "2026-08-28T09:15:00.000Z"
  }
];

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
    let isMounted = true;
    setLoading(true);
    getArticles(page, 6)
      .then(res => {
        if (isMounted) {
          if (res && res.data) {
            if (Array.isArray(res.data) && res.data.length > 0) {
              setArticles(res.data);
            } else if (res.data.articles && res.data.articles.length > 0) {
              setArticles(res.data.articles);
              if (res.data.totalPages) setTotalPages(res.data.totalPages);
            } else {
              setArticles(FALLBACK_ARTICLES);
            }
          } else {
            setArticles(FALLBACK_ARTICLES);
          }
        }
      })
      .catch(err => {
        console.warn('Using local fallback articles:', err.message);
        if (isMounted) setArticles(FALLBACK_ARTICLES);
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
      <header className="section" style={{ padding: '4.5rem 0 2rem', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <span className="section-eyebrow">OFFICIAL NEWSROOM</span>
            <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)' }}>
              Dispatches &amp; technical articles
            </h1>
            <p className="section-lead mx-auto">
              Announcements, engineering deep-dives, and cohort roadmaps from the student leaders and mentors of CodeLABS at JMIT Radaur.
            </p>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container">
          {loading ? (
            <NewsGridSkeleton count={6} />
          ) : (
            <>
              <div className="news-grid">
                {articles.map((article) => {
                  const articleLink = `/news/${article.slug || article.customId || article._id}`;
                  const displayTag = getArticleTag(article);

                  return (
                    <Link to={articleLink} key={article._id || article.customId} className="news-card">
                      <div className="news-img-box">
                        <img 
                          src={article.image || article.coverImage || "/assets/banner.png"} 
                          alt={article.title} 
                          className="news-img"
                          onError={(e) => {
                            e.target.src = "/assets/banner.png";
                          }}
                        />
                        <span className="news-badge-ribbon">
                          {displayTag}
                        </span>
                      </div>

                      <div className="news-card-body">
                        <div className="news-date">
                          {formatDate(article.date || article.createdAt)} • {article.author || 'CodeLABS Lead'}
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
          )}
        </div>
      </section>
    </main>
  );
}
