import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArticleById } from '../services/api';

export default function ArticleView() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    getArticleById(id)
      .then(res => {
        if (res?.data) {
          setArticle(res.data);
          setRelated(res.related || []);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'August 2026';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  if (notFound) {
    return (
      <main className="section" style={{ minHeight: '80vh' }}>
        <div className="container">
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', padding: '3.5rem 1.5rem', textAlign: 'center', boxShadow: 'var(--shadow-black-lg)', maxWidth: '600px', margin: '0 auto' }}>
            <div className="mono text-accent" style={{ fontSize: '1rem', fontWeight: 900, marginBottom: '0.5rem' }}>404 ERROR</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '1rem' }}>Article Not Found</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              The requested news dispatch does not exist or has been removed.
            </p>
            <Link to="/news" className="btn-brutal">&larr; Return to Newsroom</Link>
          </div>
        </div>
      </main>
    );
  }

  if (loading || !article) {
    return (
      <main className="section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="mono text-accent" style={{ fontSize: '1rem', fontWeight: 800 }}>Loading dispatch...</div>
      </main>
    );
  }

  const clean = (article.content || '').replace(/<[^>]*>/g, ' ');
  const words = clean.trim().split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.ceil(words / 200));
  const hasImg = Boolean(article.image && (article.image.startsWith('data:') || article.image.startsWith('http') || article.image.includes('/')));

  return (
    <main className="section" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="article-wrap">
          <div className="article-top-nav">
            <Link to="/news" className="back-btn">&larr; Back to Newsroom</Link>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>OFFICIAL DISPATCH</span>
          </div>

          <div className="article-header-card">
            <div className="article-meta-row">
              <span className="hero-tag red">OFFICIAL UPDATE</span>
              <span>&bull;</span>
              <span className="text-accent">{formatDate(article.date)}</span>
              <span>&bull;</span>
              <span>{readingTime} min read</span>
            </div>
            <h1 className="article-h1">{article.title}</h1>
          </div>

          {hasImg && (
            <div className="article-featured-img-box">
              <img src={article.image} alt={article.title} className="article-featured-img" />
            </div>
          )}

          <div className="article-body-card">
            <div 
              className="article-content"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: '3rem' }}>
              <div className="section-eyebrow">CONTINUE READING</div>
              <h2 className="section-title" style={{ fontSize: '1.5rem' }}>Related Dispatches</h2>
              <div className="related-grid">
                {related.map(rel => {
                  const relSnippet = (rel.content || '').replace(/<[^>]*>/g, ' ').slice(0, 80) + '...';
                  const relId = rel.customId || rel._id;
                  const hasRelImg = Boolean(rel.image && (rel.image.startsWith('data:') || rel.image.startsWith('http') || rel.image.includes('/')));
                  return (
                    <Link
                      to={`/news/${encodeURIComponent(relId)}`}
                      key={relId}
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', boxShadow: 'var(--shadow-black)', textDecoration: 'none', color: '#fff', display: 'flex', flexDirection: 'column' }}
                    >
                      <div style={{ height: '130px', background: '#000', overflow: 'hidden', borderBottom: '1px solid var(--border-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {hasRelImg ? (
                          <img src={rel.image} alt={rel.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <img src="/assets/logo.png" alt="CodeLABS" style={{ height: '40px', width: 'auto', opacity: 0.7 }} />
                        )}
                      </div>
                      <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div className="mono text-accent" style={{ fontSize: '0.65rem', marginBottom: '0.3rem' }}>{formatDate(rel.date)}</div>
                        <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 800, color: '#fff', lineHeight: 1.3, marginBottom: '0.4rem' }}>{rel.title}</h4>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, flex: 1 }}>{relSnippet}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
