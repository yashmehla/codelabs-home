import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getArticles, createArticle, updateArticle, deleteArticle, verifyAdmin } from '../services/api';

const ADMIN_STORAGE_KEY = "codelabs_admin_auth";
const ADMIN_PASS_STORAGE_KEY = "codelabs_admin_secret_pass";

const getArticleTag = (article) => {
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

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'ANNOUNCEMENT',
    author: 'Executive Council',
    summary: '',
    image: '',
    content: ''
  });

  useEffect(() => {
    const savedPass = localStorage.getItem(ADMIN_PASS_STORAGE_KEY);
    if (savedPass) {
      // Re-verify stored secret against environment secret
      verifyAdmin(savedPass)
        .then(() => {
          setIsAuthenticated(true);
          fetchArticles();
        })
        .catch(() => {
          // In case of backend offline, check VITE_ADMIN_SECRET_KEY fallback if defined
          const viteSecret = import.meta.env.VITE_ADMIN_SECRET_KEY;
          if (viteSecret && savedPass === viteSecret) {
            setIsAuthenticated(true);
            fetchArticles();
          } else {
            localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
            localStorage.removeItem(ADMIN_STORAGE_KEY);
            setIsAuthenticated(false);
          }
        });
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsVerifying(true);

    const cleanPasscode = passcode.trim();

    try {
      // 1. Verify against backend which strictly validates process.env.ADMIN_SECRET_KEY
      await verifyAdmin(cleanPasscode);
      localStorage.setItem(ADMIN_STORAGE_KEY, "granted");
      localStorage.setItem(ADMIN_PASS_STORAGE_KEY, cleanPasscode);
      setIsAuthenticated(true);
      fetchArticles();
    } catch (err) {
      // Check Vite client environment variable fallback
      const viteSecret = import.meta.env.VITE_ADMIN_SECRET_KEY;
      if (viteSecret && cleanPasscode === viteSecret) {
        localStorage.setItem(ADMIN_STORAGE_KEY, "granted");
        localStorage.setItem(ADMIN_PASS_STORAGE_KEY, cleanPasscode);
        setIsAuthenticated(true);
        fetchArticles();
      } else {
        setAuthError(err.response?.data?.message || 'Invalid Admin Secret Key. Access denied.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
    setIsAuthenticated(false);
    setPasscode('');
  };

  const getStoredKey = () => {
    return localStorage.getItem(ADMIN_PASS_STORAGE_KEY) || passcode || '';
  };

  const fetchArticles = () => {
    setLoading(true);
    getArticles(1, '', 50, true)
      .then(res => {
        if (res) {
          const list = Array.isArray(res.data) ? res.data : (res.data?.articles || (Array.isArray(res) ? res : []));
          setArticles(list);
        }
      })
      .catch(err => {
        console.error('Failed to load articles:', err);
      })
      .finally(() => setLoading(false));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'title' && !editingId ? {
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      } : {})
    }));
  };

  const insertFormatting = (prefix, suffix = '') => {
    const textarea = document.getElementById('article-content-area');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = formData.content.substring(start, end);
    const replacement = `${prefix}${selected || 'text'}${suffix}`;
    const newContent = formData.content.substring(0, start) + replacement + formData.content.substring(end);
    setFormData(prev => ({ ...prev, content: newContent }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!formData.title || !formData.content) {
      setMessage({ text: 'Title and content are required.', type: 'error' });
      return;
    }

    const adminKey = getStoredKey();
    const payload = {
      ...formData,
      image: formData.image || '',
      coverImage: formData.image || '',
      tags: [formData.category, 'CodeLABS', 'JMIT']
    };

    try {
      if (editingId) {
        await updateArticle(editingId, payload, adminKey);
        setMessage({ text: 'Article updated successfully!', type: 'success' });
      } else {
        await createArticle(payload, adminKey);
        setMessage({ text: 'Article published successfully!', type: 'success' });
      }
      resetForm();
      fetchArticles();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to save article.', type: 'error' });
    }
  };

  const handleEdit = (article) => {
    setEditingId(article._id || article.customId);
    setFormData({
      title: article.title || '',
      slug: article.slug || article.customId || '',
      category: getArticleTag(article),
      author: article.author || 'Executive Council',
      summary: article.summary || '',
      image: article.image || article.coverImage || '',
      content: article.content || ''
    });
    window.scrollTo({ top: 200, behavior: 'smooth' });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Please select a valid image file (PNG, JPG, WebP, etc.)', type: 'error' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // High-quality client-side optimization to avoid huge payloads
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 1400;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.88);

        setFormData(prev => ({ ...prev, image: optimizedDataUrl }));
        setMessage({ text: `Banner image "${file.name}" uploaded successfully!`, type: 'success' });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const removeBannerImage = () => {
    setFormData(prev => ({ ...prev, image: '' }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    const adminKey = getStoredKey();
    
    // 1. Optimistically update local state immediately so published list refreshes instantly
    setArticles(prev => prev.filter(a => a._id !== id && a.customId !== id));

    try {
      await deleteArticle(id, adminKey);
      setMessage({ text: 'Article deleted and published list refreshed successfully.', type: 'success' });
      // 2. Fetch fresh published records from database to ensure exact sync
      fetchArticles();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to delete article.', type: 'error' });
      fetchArticles();
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      slug: '',
      category: 'ANNOUNCEMENT',
      author: 'Executive Council',
      summary: '',
      image: '',
      content: ''
    });
  };

  // 1. Password Gated Login Screen
  if (!isAuthenticated) {
    return (
      <main className="section" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ maxWidth: '440px' }}>
          <div className="claude-card" style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
            <span className="dark-pill" style={{ marginBottom: '1rem', display: 'inline-block' }}>
              ADMINISTRATIVE STUDIO
            </span>

            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 400, color: '#faf9f5', marginBottom: '0.65rem' }}>
              Restricted Access
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.75rem', lineHeight: 1.55 }}>
              Enter the <code>ADMIN_SECRET_KEY</code> environment secret to manage news dispatches and editorial releases.
            </p>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input 
                type="password" 
                placeholder="Enter ADMIN_SECRET_KEY..." 
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-pill)',
                  color: '#ffffff',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />

              {authError && (
                <div style={{ color: 'var(--accent-red-bright)', fontSize: '0.82rem', textAlign: 'center' }}>
                  {authError}
                </div>
              )}

              <button 
                type="submit" 
                className="btn-white" 
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={isVerifying}
              >
                {isVerifying ? 'Verifying...' : 'Authenticate Studio →'}
              </button>
            </form>

            <div style={{ marginTop: '1.5rem', borderTop: 'var(--border-subtle)', paddingTop: '1rem' }}>
              <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textDecoration: 'none' }}>
                &larr; Return to Public Portal
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // 2. Authenticated Editorial Studio
  return (
    <main className="section" style={{ paddingTop: '3.5rem' }}>
      <div className="container">
        {/* Studio Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="mono text-accent" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
              VERIFIED EDITORIAL STUDIO
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 400, color: '#faf9f5', margin: '0.25rem 0' }}>
              Newsroom Manager
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Manage official club dispatches, roadmaps, and announcements.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <Link to="/news" className="btn-outline btn-sm">
              View Public Newsroom &rarr;
            </Link>
            <button type="button" onClick={handleLogout} className="btn-outline btn-sm" style={{ color: 'var(--accent-red-bright)' }}>
              Lock Studio
            </button>
          </div>
        </div>

        {message.text && (
          <div style={{
            padding: '0.85rem 1.25rem',
            borderRadius: 'var(--radius-card-sm)',
            marginBottom: '1.75rem',
            background: message.type === 'success' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            border: message.type === 'success' ? '1px solid rgba(34, 197, 94, 0.35)' : '1px solid rgba(239, 68, 68, 0.35)',
            color: message.type === 'success' ? '#4ade80' : '#f87171',
            fontSize: '0.88rem'
          }}>
            {message.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: '2.5rem' }}>
          {/* Article Form */}
          <div className="claude-card" style={{ padding: '2rem' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5', marginBottom: '1.5rem' }}>
              {editingId ? 'Edit Article' : 'Draft New Dispatch'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                  ARTICLE TITLE *
                </label>
                <input 
                  type="text" 
                  name="title" 
                  value={formData.title} 
                  onChange={handleInputChange} 
                  placeholder="e.g. Fall 2026 Cohort Kickoff Announcement"
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card-sm)',
                    color: '#faf9f5',
                    fontSize: '0.92rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    CATEGORY
                  </label>
                  <select 
                    name="category" 
                    value={formData.category} 
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      background: '#1c1c1a',
                      border: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-card-sm)',
                      color: '#faf9f5',
                      fontSize: '0.88rem',
                      outline: 'none'
                    }}
                  >
                    <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
                    <option value="RECRUITMENT">RECRUITMENT</option>
                    <option value="ENGINEERING">ENGINEERING</option>
                    <option value="EVENT">EVENT</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    AUTHOR
                  </label>
                  <input 
                    type="text" 
                    name="author" 
                    value={formData.author} 
                    onChange={handleInputChange} 
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-card-sm)',
                      color: '#faf9f5',
                      fontSize: '0.88rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                  ARTICLE BANNER IMAGE
                </label>

                {formData.image ? (
                  <div style={{
                    position: 'relative',
                    borderRadius: 'var(--radius-card-sm)',
                    overflow: 'hidden',
                    border: 'var(--border-subtle)',
                    background: '#141413',
                    marginBottom: '0.5rem'
                  }}>
                    <img 
                      src={formData.image} 
                      alt="Banner Preview" 
                      style={{ width: '100%', maxHeight: '180px', objectFit: 'cover', display: 'block' }}
                      onError={(e) => { e.target.src = '/assets/banner.png'; }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      display: 'flex',
                      gap: '6px'
                    }}>
                      <label 
                        htmlFor="banner-file-input" 
                        className="btn-white btn-sm"
                        style={{ padding: '0.25rem 0.65rem', fontSize: '0.72rem', cursor: 'pointer' }}
                      >
                        Change Image
                      </label>
                      <button 
                        type="button" 
                        onClick={removeBannerImage}
                        className="btn-outline btn-sm"
                        style={{ padding: '0.25rem 0.65rem', fontSize: '0.72rem', background: 'rgba(20,20,19,0.85)', color: 'var(--accent-red-bright)' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <label 
                      htmlFor="banner-file-input"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1.25rem',
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px dashed rgba(255, 255, 255, 0.2)',
                        borderRadius: 'var(--radius-card-sm)',
                        cursor: 'pointer',
                        transition: 'all 0.18s ease',
                        textAlign: 'center'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-red-bright)'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'}
                    >
                      <span style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>📁</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#faf9f5' }}>
                        Click to Upload Banner from Device
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Supports PNG, JPG, JPEG, WebP, GIF (auto-optimized)
                      </span>
                    </label>

                    {/* Fallback Direct URL Input */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="mono text-muted" style={{ fontSize: '0.7rem', flexShrink: 0 }}>OR URL:</span>
                      <input 
                        type="text" 
                        name="image" 
                        value={formData.image} 
                        onChange={handleInputChange} 
                        placeholder="Paste image URL (https://... or /assets/banner.png)"
                        style={{
                          flex: 1,
                          padding: '0.55rem 0.85rem',
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: 'var(--border-subtle)',
                          borderRadius: 'var(--radius-card-sm)',
                          color: '#faf9f5',
                          fontSize: '0.82rem',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                )}

                <input 
                  type="file" 
                  id="banner-file-input" 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                  onChange={handleFileUpload}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                  SUMMARY
                </label>
                <textarea 
                  name="summary" 
                  value={formData.summary} 
                  onChange={handleInputChange} 
                  rows="2"
                  placeholder="Brief 1-2 sentence lead overview..."
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card-sm)',
                    color: '#faf9f5',
                    fontSize: '0.88rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    CONTENT (MARKDOWN) *
                  </label>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button type="button" onClick={() => insertFormatting('## ')} className="dark-pill" style={{ cursor: 'pointer' }}>H2</button>
                    <button type="button" onClick={() => insertFormatting('### ')} className="dark-pill" style={{ cursor: 'pointer' }}>H3</button>
                    <button type="button" onClick={() => insertFormatting('**', '**')} className="dark-pill" style={{ cursor: 'pointer' }}>B</button>
                    <button type="button" onClick={() => insertFormatting('- ')} className="dark-pill" style={{ cursor: 'pointer' }}>List</button>
                  </div>
                </div>
                <textarea 
                  id="article-content-area"
                  name="content" 
                  value={formData.content} 
                  onChange={handleInputChange} 
                  rows="10"
                  required
                  placeholder="Draft your dispatch here..."
                  style={{
                    width: '100%',
                    padding: '0.85rem 1rem',
                    background: '#121211',
                    border: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card-sm)',
                    color: '#faf9f5',
                    fontSize: '0.88rem',
                    fontFamily: 'var(--font-mono)',
                    lineHeight: 1.6,
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn-white" style={{ flex: 1, justifyContent: 'center' }}>
                  {editingId ? 'Update Article' : 'Publish Dispatch'} &rarr;
                </button>
                {editingId && (
                  <button type="button" onClick={resetForm} className="btn-outline">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Published Articles List */}
          <div className="claude-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5' }}>
                Published ({articles.length})
              </h2>
              <button type="button" onClick={fetchArticles} className="dark-pill" style={{ cursor: 'pointer' }}>
                Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
                Loading records...
              </div>
            ) : articles.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
                No published articles yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '580px', overflowY: 'auto' }}>
                {articles.map(art => (
                  <div 
                    key={art._id || art.customId} 
                    style={{
                      padding: '1rem',
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-card-sm)',
                      display: 'flex',
                      gap: '0.85rem',
                      alignItems: 'flex-start'
                    }}
                  >
                    {(art.image || art.coverImage) && (
                      <div style={{ width: '60px', height: '48px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0, background: '#141413', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <img 
                          src={art.image || art.coverImage} 
                          alt={art.title} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.src = '/assets/banner.png'; }}
                        />
                      </div>
                    )}

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.02rem', fontWeight: 400, color: '#faf9f5', lineHeight: 1.3 }}>
                          {art.title}
                        </h4>
                        <span className="dark-pill" style={{ fontSize: '0.62rem', flexShrink: 0 }}>
                          {getArticleTag(art)}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.15rem' }}>
                        <button 
                          type="button" 
                          onClick={() => handleEdit(art)} 
                          className="btn-outline btn-sm"
                          style={{ padding: '0.22rem 0.6rem', fontSize: '0.72rem' }}
                        >
                          Edit
                        </button>
                        <button 
                          type="button" 
                          onClick={() => handleDelete(art._id || art.customId)} 
                          className="btn-outline btn-sm"
                          style={{ padding: '0.22rem 0.6rem', fontSize: '0.72rem', color: 'var(--accent-red-bright)' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
