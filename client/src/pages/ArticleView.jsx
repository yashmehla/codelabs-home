import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArticleById, getArticles } from '../services/api';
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

function ArticleSkeleton() {
  return (
    <div className="article-wrap" aria-busy="true" aria-label="Loading article content">
      {/* Top back link skeleton */}
      <div className="article-top-nav" style={{ marginBottom: '2rem' }}>
        <div className="skeleton-box" style={{ width: '150px', height: '20px', borderRadius: '20px' }} />
        <div className="skeleton-box" style={{ width: '120px', height: '14px' }} />
      </div>

      {/* Header metadata skeleton */}
      <div className="article-header-card" style={{ marginBottom: '2.25rem' }}>
        <div className="article-meta-row" style={{ gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="skeleton-box" style={{ width: '90px', height: '24px', borderRadius: '9999px' }} />
          <div className="skeleton-box" style={{ width: '110px', height: '16px' }} />
          <div className="skeleton-box" style={{ width: '140px', height: '16px' }} />
        </div>

        {/* Title skeleton lines */}
        <div className="skeleton-box" style={{ width: '92%', height: '42px', marginBottom: '0.85rem' }} />
        <div className="skeleton-box" style={{ width: '68%', height: '42px', marginBottom: '1.5rem' }} />

        {/* Summary skeleton */}
        <div className="skeleton-box" style={{ width: '100%', height: '20px', marginBottom: '0.5rem' }} />
        <div className="skeleton-box" style={{ width: '80%', height: '20px' }} />
      </div>

      {/* Featured Cover Image Skeleton */}
      <div 
        className="skeleton-box" 
        style={{ 
          width: '100%', 
          aspectRatio: '16 / 9', 
          maxHeight: '440px', 
          marginBottom: '2.5rem',
          borderRadius: 'var(--radius-card)'
        }} 
      />

      {/* Body Content Skeleton */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '3.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="skeleton-box" style={{ width: '100%', height: '18px' }} />
          <div className="skeleton-box" style={{ width: '98%', height: '18px' }} />
          <div className="skeleton-box" style={{ width: '92%', height: '18px' }} />
          <div className="skeleton-box" style={{ width: '60%', height: '18px' }} />
        </div>

        {/* Section Title Skeleton */}
        <div className="skeleton-box" style={{ width: '45%', height: '28px', margin: '1.25rem 0 0.5rem' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="skeleton-box" style={{ width: '100%', height: '18px' }} />
          <div className="skeleton-box" style={{ width: '96%', height: '18px' }} />
          <div className="skeleton-box" style={{ width: '88%', height: '18px' }} />
          <div className="skeleton-box" style={{ width: '72%', height: '18px' }} />
        </div>

        {/* Bullet List Skeleton */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="skeleton-box" style={{ width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 }} />
            <div className="skeleton-box" style={{ width: '85%', height: '16px' }} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="skeleton-box" style={{ width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 }} />
            <div className="skeleton-box" style={{ width: '90%', height: '16px' }} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="skeleton-box" style={{ width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 }} />
            <div className="skeleton-box" style={{ width: '78%', height: '16px' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ArticleView() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    let isMounted = true;
    setLoading(true);
    setError(false);

    getArticleById(id)
      .then(res => {
        if (isMounted) {
          if (res && res.data) {
            setArticle(res.data);
            setPageSEO({
              title: res.data.title || 'Official Announcement',
              description: res.data.summary || (res.data.content ? res.data.content.slice(0, 160) : 'CodeLABS Official Notice'),
              path: `/news/${id}`
            });
          } else {
            setError(true);
          }
        }
      })
      .catch(err => {
        console.error('Failed to load article:', err.message);
        if (isMounted) setError(true);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    // Fetch related articles
    getArticles(1, 3)
      .then(res => {
        if (isMounted && res && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data.articles || []);
          setRelated(list.filter(a => a._id !== id && a.slug !== id && a.customId !== id).slice(0, 2));
        }
      })
      .catch(() => {});

    return () => { isMounted = false; };
  }, [id]);

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const renderFormattedContent = (rawText) => {
    if (!rawText) return null;
    
    if (rawText.includes('<p>') || rawText.includes('<h2>') || rawText.includes('<div>')) {
      return <div dangerouslySetInnerHTML={{ __html: rawText }} />;
    }

    const lines = rawText.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} style={{ height: '0.85rem' }} />;
      if (trimmed.startsWith('# ')) {
        return <h1 key={idx} style={{ fontSize: '2rem', color: '#faf9f5', margin: '2rem 0 1rem', fontFamily: 'var(--font-serif)', fontWeight: 400 }}>{trimmed.slice(2)}</h1>;
      }
      if (trimmed.startsWith('## ')) {
        return <h2 key={idx} style={{ fontSize: '1.5rem', color: '#faf9f5', margin: '1.75rem 0 0.85rem', fontFamily: 'var(--font-serif)', fontWeight: 400 }}>{trimmed.slice(3)}</h2>;
      }
      if (trimmed.startsWith('### ')) {
        return <h3 key={idx} style={{ fontSize: '1.25rem', color: '#faf9f5', margin: '1.35rem 0 0.5rem', fontFamily: 'var(--font-serif)', fontWeight: 400 }}>{trimmed.slice(4)}</h3>;
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <div key={idx} style={{ display: 'flex', gap: '0.65rem', marginBottom: '0.55rem', paddingLeft: '0.5rem' }}>
            <span style={{ color: 'var(--accent-red-bright)' }}>&bull;</span>
            <span>{trimmed.slice(2)}</span>
          </div>
        );
      }
      if (/^\d+\.\s/.test(trimmed)) {
        const parts = trimmed.split(/^\d+\.\s/);
        return (
          <div key={idx} style={{ display: 'flex', gap: '0.65rem', marginBottom: '0.65rem', paddingLeft: '0.5rem' }}>
            <span className="mono text-accent" style={{ fontSize: '0.86rem', marginTop: '2px' }}>
              {trimmed.match(/^\d+/)[0]}.
            </span>
            <span>{parts[1]}</span>
          </div>
        );
      }
      return <p key={idx} style={{ marginBottom: '1.35rem' }}>{line}</p>;
    });
  };

  return (
    <main className="section" style={{ padding: '3.5rem 0 5.5rem' }}>
      <div className="container">
        {loading ? (
          <ArticleSkeleton />
        ) : error || !article ? (
          <div className="article-wrap" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <span className="section-eyebrow">ARTICLE NOT FOUND</span>
            <h1 className="article-h1" style={{ marginBottom: '1rem' }}>
              Dispatch Unavailable
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
              The article you are looking for may have been removed or has not been published yet.
            </p>
            <Link to="/news" className="btn-white">
              &larr; Return to Newsroom
            </Link>
          </div>
        ) : (
          <div className="article-wrap">
            {/* Back link */}
            <div className="article-top-nav">
              <Link to="/news" className="back-btn">
                &larr; Back to Newsroom
              </Link>
              <span className="mono text-muted" style={{ fontSize: '0.74rem' }}>
                CODELABS DISPATCH
              </span>
            </div>

            {/* Article Header Card */}
            <article className="article-header-card">
              <div className="article-meta-row">
                <span className="dark-pill">
                  {getArticleTag(article)}
                </span>
                <span>{formatDate(article.date || article.createdAt)}</span>
                <span>&bull;</span>
                <span>By {article.author || 'CodeLABS Executive Council'}</span>
              </div>

              <h1 className="article-h1">{article.title}</h1>
              
              {article.summary && (
                <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', marginTop: '1.25rem', lineHeight: 1.65 }}>
                  {article.summary}
                </p>
              )}
            </article>

            {/* Featured Cover Image */}
            {(article.image || article.coverImage) && (
              <div className="article-featured-img-box">
                <img 
                  src={article.image || article.coverImage} 
                  alt={article.title} 
                  className="article-featured-img"
                  onError={(e) => {
                    e.target.src = "/assets/banner.png";
                  }}
                />
              </div>
            )}

            {/* Article Body Card */}
            <div className="article-body-card">
              {renderFormattedContent(article.content)}
            </div>

            {/* Related Articles */}
            {related.length > 0 && (
              <div style={{ marginTop: '4rem', paddingTop: '2.5rem', borderTop: 'var(--border-subtle)' }}>
                <span className="section-eyebrow">CONTINUE READING</span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400, color: '#faf9f5', marginBottom: '1.5rem' }}>
                  Related Dispatches
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                  {related.map(rel => (
                    <Link 
                      to={`/news/${rel.slug || rel.customId || rel._id}`} 
                      key={rel._id || rel.customId} 
                      className="news-card"
                    >
                      <div className="news-card-body">
                        <div className="news-date">{formatDate(rel.date || rel.createdAt)}</div>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 400, color: '#faf9f5', margin: '0.45rem 0' }}>
                          {rel.title}
                        </h4>
                        <p className="news-snippet" style={{ fontSize: '0.84rem' }}>{rel.summary}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
