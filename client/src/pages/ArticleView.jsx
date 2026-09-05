import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArticleById, getArticles } from '../services/api';

const FALLBACK_ARTICLE = {
  _id: "news-01",
  title: "CodeLABS Official Launch: Establishing JMIT's Premier Technical & Computing Club",
  slug: "codelabs-official-launch-august-2026",
  summary: "Founded in August 2026, CodeLABS unites students across AI & Machine Learning, Fullstack MERN & Java, and Data Structures & Algorithms.",
  category: "ANNOUNCEMENT",
  coverImage: "/assets/banner.png",
  author: "Executive Council",
  createdAt: "2026-08-20T10:00:00.000Z",
  content: `
# CodeLABS Official Launch • August 2026

We are thrilled to announce the official launch of **CodeLABS**, the premier student-driven technical and computing club of **Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT)**, Radaur.

## Our Core Mission

CodeLABS was founded with a singular purpose: to bridge the gap between academic curriculum and high-impact industry engineering practices. Through rigorous peer mentorship, hands-on development sprints, and competitive coding, we prepare students to build world-class software and excel in top-tier technical careers.

## Three Structured Domain Tracks

Our cohort operates across three specialized technical tracks:

1. **AI & Machine Learning:** Foundations of mathematical modeling, supervised & unsupervised machine learning, deep learning with PyTorch, computer vision with OpenCV, and generative AI pipelines.
2. **Development (MERN & Enterprise Java):** Modern fullstack web engineering using React, Node.js, Express, MongoDB, and enterprise-grade Java with Spring Boot 3.
3. **Technical (DSA in C++ & Java):** Algorithmic problem solving, standard template libraries, advanced graph algorithms, and weekly competitive programming sprints on LeetCode and Codeforces.

## Fall 2026 Intake Announcement

Intakes for our inaugural Fall 2026 cohort will officially open on **September 01, 2026**. All engineering students across all branches at JMIT Radaur are encouraged to apply.
  `
};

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

export default function ArticleView() {
  const { id } = useParams();
  const [article, setArticle] = useState(FALLBACK_ARTICLE);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    let isMounted = true;
    setLoading(true);

    getArticleById(id)
      .then(res => {
        if (isMounted && res.data) {
          setArticle(res.data);
        }
      })
      .catch(err => {
        console.warn('Using local fallback article view:', err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    // Fetch related articles
    getArticles(1, 3)
      .then(res => {
        if (isMounted && res.data) {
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

  const displayTag = getArticleTag(article);

  return (
    <main className="section" style={{ padding: '3.5rem 0 5.5rem' }}>
      <div className="container">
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
                {displayTag}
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
      </div>
    </main>
  );
}
