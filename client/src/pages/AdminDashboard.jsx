import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getArticles, createArticle, updateArticle, deleteArticle } from '../services/api';

const ADMIN_STORAGE_KEY = 'codelabs_mern_admin_key';
const DEFAULT_KEY = 'CodeLABS2026';

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState(sessionStorage.getItem(ADMIN_STORAGE_KEY) || '');
  const [isAuth, setIsAuth] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Articles & Editor State
  const [articles, setArticles] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [activeTab, setActiveTab] = useState('write'); // 'write' | 'preview'
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: '' }
  const [searchTable, setSearchTable] = useState('');

  const textareaRef = useRef(null);

  // Check stored auth
  useEffect(() => {
    const key = adminKey.trim().toLowerCase();
    if (key === 'codelabs2026' || key === 'imperiumairways2025') {
      setIsAuth(true);
      loadArticlesList();
    }
  }, [adminKey]);

  const loadArticlesList = () => {
    setLoadingList(true);
    getArticles(1, '', 100)
      .then(res => {
        if (res && res.data) {
          setArticles(res.data);
        } else {
          setArticles([]);
        }
      })
      .catch(err => {
        console.error('Error loading articles:', err);
      })
      .finally(() => setLoadingList(false));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const cleanPass = passwordInput.trim();
    if (cleanPass.toLowerCase() === 'codelabs2026' || cleanPass.toLowerCase() === 'imperiumairways2025') {
      sessionStorage.setItem(ADMIN_STORAGE_KEY, cleanPass);
      setAdminKey(cleanPass);
      setIsAuth(true);
      setLoginError('');
    } else {
      setLoginError('Invalid Passcode. Enter CodeLABS2026 to unlock.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    setAdminKey('');
    setIsAuth(false);
  };

  // Image Upload to Base64
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setFeedback({ type: 'error', message: 'Image exceeds 8MB limit. Please choose a smaller image.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      setFeedback({ type: 'success', message: 'Cover image attached successfully!' });
    };
    reader.readAsDataURL(file);
  };

  // Markdown / HTML Formatting Toolbar
  const insertFormatting = (prefix, suffix = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.substring(start, end);
    const replacement = prefix + (selected || 'Text') + suffix;

    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selected.length || 4));
    }, 10);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFeedback({ type: 'error', message: 'Please provide an article headline.' });
      return;
    }
    if (!content.trim()) {
      setFeedback({ type: 'error', message: 'Article body content cannot be empty.' });
      return;
    }

    setSaving(true);
    setFeedback(null);

    // Format content as clean HTML paragraphs if plain text
    let formattedBody = content;
    if (!formattedBody.includes('<p>') && !formattedBody.includes('<h1>') && !formattedBody.includes('<div>')) {
      formattedBody = formattedBody
        .split('\n\n')
        .filter(Boolean)
        .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
        .join('');
    }

    const payload = {
      title: title.trim(),
      content: formattedBody,
      image: image || ''
    };

    const effectiveKey = adminKey || DEFAULT_KEY;

    try {
      if (editId) {
        await updateArticle(editId, payload, effectiveKey);
        setFeedback({ type: 'success', message: `Article "${title}" updated successfully in MongoDB!` });
      } else {
        await createArticle(payload, effectiveKey);
        setFeedback({ type: 'success', message: `New dispatch "${title}" published live to MongoDB!` });
      }
      resetForm();
      loadArticlesList();
    } catch (err) {
      console.error('Save error:', err);
      const errMsg = err?.response?.data?.message || err.message || 'Failed to save to MongoDB.';
      setFeedback({ type: 'error', message: `Error: ${errMsg}` });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (art) => {
    setEditId(art.customId || art._id);
    setTitle(art.title || '');
    // Strip extra outer p tags for simpler editing if needed
    setContent(art.content || '');
    setImage(art.image || '');
    setActiveTab('write');
    setFeedback({ type: 'success', message: `Editing: "${art.title}"` });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, artTitle) => {
    if (!window.confirm(`Are you sure you want to permanently delete:\n\n"${artTitle}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    const effectiveKey = adminKey || DEFAULT_KEY;
    try {
      await deleteArticle(id, effectiveKey);
      setFeedback({ type: 'success', message: `Article deleted successfully from MongoDB.` });
      if (editId === id) resetForm();
      loadArticlesList();
    } catch (err) {
      console.error('Delete error:', err);
      setFeedback({ type: 'error', message: `Delete failed: ${err.message}` });
    }
  };

  const resetForm = () => {
    setEditId(null);
    setTitle('');
    setContent('');
    setImage('');
    setActiveTab('write');
  };

  // Word count & Reading time
  const wordCount = content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const filteredArticles = articles.filter(a => {
    const q = searchTable.toLowerCase().trim();
    return !q || (a.title || '').toLowerCase().includes(q) || (a.customId || '').toLowerCase().includes(q);
  });

  // 1. Login View
  if (!isAuth) {
    return (
      <main className="section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="container" style={{ maxWidth: '460px' }}>
          <div style={{ background: 'rgba(10, 14, 22, 0.95)', border: '1px solid var(--border-bold)', padding: '2.5rem 2rem', boxShadow: 'var(--shadow-black-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <img src="/assets/logo.png" alt="CodeLABS" style={{ height: '36px', border: '1px solid var(--border-bold)', padding: '2px', background: '#000' }} />
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.25rem', color: '#fff' }}>CodeLABS Admin</div>
                <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--accent-red-bright)', fontWeight: 800 }}>NEWSROOM STUDIO</div>
              </div>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Enter the administrative passcode to compose, edit, or delete dispatches across the CodeLABS newsroom.
            </p>

            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '0.45rem' }}>
                  ADMIN PASSCODE:
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter CodeLABS2026"
                  className="search-input-field"
                  style={{ width: '100%', padding: '0.75rem 0.9rem', fontSize: '0.9rem' }}
                  autoFocus
                />
              </div>

              {loginError && (
                <div style={{ color: 'var(--accent-red-bright)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', marginBottom: '1rem', fontWeight: 700 }}>
                  {loginError}
                </div>
              )}

              <button type="submit" className="btn-brutal" style={{ width: '100%', padding: '0.75rem' }}>
                Unlock Studio &rarr;
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  // 2. Authenticated Admin Studio
  return (
    <main className="section" style={{ minHeight: '85vh', paddingBottom: '4rem' }}>
      <div className="container">
        {/* Top Header Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem', background: 'rgba(10, 14, 22, 0.92)', border: '1px solid var(--border-bold)', padding: '1.25rem 1.5rem', boxShadow: 'var(--shadow-black)' }}>
          <div>
            <div className="section-eyebrow" style={{ color: 'var(--accent-red-bright)' }}>MONGODB NEWSROOM STUDIO</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 900, color: '#fff' }}>
              {editId ? 'Edit News Dispatch' : 'Compose News Dispatch'}
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/news" className="btn-brutal btn-dark btn-sm">
              &larr; View Live Newsroom
            </Link>
            <button onClick={handleLogout} className="btn-brutal btn-sm" style={{ background: '#1e293b', borderColor: '#334155' }}>
              Lock Studio
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div style={{ 
            background: feedback.type === 'success' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)', 
            border: `1px solid ${feedback.type === 'success' ? '#22c55e' : '#ef4444'}`, 
            padding: '0.85rem 1.25rem', 
            marginBottom: '1.5rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            boxShadow: 'var(--shadow-black)'
          }}>
            <span style={{ color: '#fff', fontSize: '0.88rem', fontWeight: 600 }}>{feedback.message}</span>
            <button onClick={() => setFeedback(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 800 }}>&times;</button>
          </div>
        )}

        {/* Editor Grid: Form on Left, Live Preview / Details on Right */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginBottom: '3rem' }}>
          <form onSubmit={handleSave} style={{ background: 'rgba(10, 14, 22, 0.94)', border: '1px solid var(--border-bold)', padding: '2rem 1.75rem', boxShadow: 'var(--shadow-black-lg)' }}>
            
            {/* Title Input */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '0.45rem' }}>
                <span>HEADLINE / TITLE:</span>
                <span>{title.length} characters</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CodeLABS Inaugural Hackathon Sprints Announced for Fall 2026..."
                className="search-input-field"
                style={{ width: '100%', fontSize: '1.1rem', padding: '0.85rem 1rem', fontWeight: 700, color: '#fff', background: 'rgba(6, 8, 12, 0.95)' }}
                required
              />
            </div>

            {/* Cover Image Uploader */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="mono" style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '0.45rem' }}>
                FEATURED COVER IMAGE (OPTIONAL):
              </label>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                <label className="btn-brutal btn-dark btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                  <span>Choose Image File (JPG/PNG/WebP)</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                </label>

                {image && (
                  <button 
                    type="button" 
                    onClick={() => setImage('')} 
                    className="mono" 
                    style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.35rem 0.75rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 800 }}
                  >
                    Remove Cover &times;
                  </button>
                )}
              </div>

              {image && (
                <div style={{ marginTop: '0.85rem', width: '100%', maxHeight: '180px', overflow: 'hidden', border: '1px solid var(--border-bold)', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={image} alt="Preview" style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                </div>
              )}
            </div>

            {/* Editor Mode Tabs & Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-dim)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className={`filter-chip ${activeTab === 'write' ? 'active' : ''}`}
                  onClick={() => setActiveTab('write')}
                >
                  Write / Compose
                </button>
                <button
                  type="button"
                  className={`filter-chip ${activeTab === 'preview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('preview')}
                >
                  Live Preview
                </button>
              </div>

              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {wordCount} words &bull; ~{readingTime} min read
              </div>
            </div>

            {/* Formatting Toolbar (Only in Write mode) */}
            {activeTab === 'write' && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem', background: 'rgba(6, 8, 12, 0.85)', padding: '0.45rem', border: '1px solid var(--border-dim)' }}>
                <button type="button" onClick={() => insertFormatting('<h2>', '</h2>')} className="admin-toolbar-btn">H2</button>
                <button type="button" onClick={() => insertFormatting('<h3>', '</h3>')} className="admin-toolbar-btn">H3</button>
                <button type="button" onClick={() => insertFormatting('<strong>', '</strong>')} className="admin-toolbar-btn"><b>B</b></button>
                <button type="button" onClick={() => insertFormatting('<em>', '</em>')} className="admin-toolbar-btn"><i>I</i></button>
                <button type="button" onClick={() => insertFormatting('<blockquote>', '</blockquote>')} className="admin-toolbar-btn">Quote</button>
                <button type="button" onClick={() => insertFormatting('<code>', '</code>')} className="admin-toolbar-btn">Code</button>
                <button type="button" onClick={() => insertFormatting('<pre><code>', '</code></pre>')} className="admin-toolbar-btn">Code Block</button>
                <button type="button" onClick={() => insertFormatting('<ul>\n  <li>', '</li>\n</ul>')} className="admin-toolbar-btn">List</button>
                <button type="button" onClick={() => insertFormatting('<a href="https://" target="_blank">', '</a>')} className="admin-toolbar-btn">Link</button>
              </div>
            )}

            {/* Body Content Area */}
            {activeTab === 'write' ? (
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your announcement, engineering article, or sprint details here...\n\nYou can write regular text or use HTML tags like <h2>, <p>, <ul>, <li>, <strong>."
                rows={14}
                style={{
                  width: '100%',
                  background: 'rgba(6, 8, 12, 0.95)',
                  border: '1px solid var(--border-bold)',
                  color: '#f8fafc',
                  padding: '1rem',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.95rem',
                  lineHeight: '1.65',
                  resize: 'vertical',
                  marginBottom: '1.5rem'
                }}
                required
              />
            ) : (
              <div style={{
                background: 'rgba(6, 8, 12, 0.95)',
                border: '1px solid var(--border-bold)',
                padding: '1.5rem',
                minHeight: '280px',
                marginBottom: '1.5rem',
                color: 'var(--text-secondary)'
              }}>
                <h2 style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: '1.5rem', fontWeight: 900, marginBottom: '1rem' }}>
                  {title || 'Untitled Article Preview'}
                </h2>
                <div 
                  className="article-content"
                  dangerouslySetInnerHTML={{ __html: content || '<p style="color: var(--text-muted); font-style: italic;">No content written yet...</p>' }}
                />
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <button 
                type="submit" 
                disabled={saving}
                className="btn-brutal btn-lg"
                style={{ padding: '0.85rem 2rem', opacity: saving ? 0.6 : 1 }}
              >
                {saving ? 'Saving to MongoDB...' : (editId ? 'Update Dispatch &rarr;' : 'Publish Dispatch &rarr;')}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn-brutal btn-dark btn-lg"
                >
                  Cancel Edit / Compose New
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Existing Articles Manager Table */}
        <div style={{ background: 'rgba(10, 14, 22, 0.94)', border: '1px solid var(--border-bold)', padding: '2rem 1.75rem', boxShadow: 'var(--shadow-black)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>
                All Database Dispatches ({articles.length})
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Live dispatches currently stored in MongoDB Atlas. Click Edit or Delete to modify in real-time.
              </p>
            </div>

            <input
              type="text"
              placeholder="Search table by title..."
              value={searchTable}
              onChange={(e) => setSearchTable(e.target.value)}
              className="search-input-field"
              style={{ padding: '0.45rem 0.85rem', width: '260px', fontSize: '0.8rem' }}
            />
          </div>

          {loadingList ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--accent-red-bright)', fontFamily: 'var(--font-mono)' }}>
              Loading articles from MongoDB...
            </div>
          ) : filteredArticles.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              No articles found in MongoDB.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Headline</th>
                    <th>Cover</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredArticles.map(art => {
                    const artId = art.customId || art._id;
                    const dateStr = art.date ? new Date(art.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'August 2026';
                    return (
                      <tr key={artId}>
                        <td className="mono" style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>{dateStr}</td>
                        <td style={{ fontWeight: 700, color: '#fff', maxWidth: '400px' }}>
                          <Link to={`/news/${encodeURIComponent(artId)}`} target="_blank" style={{ color: '#fff', textDecoration: 'none' }}>
                            {art.title}
                          </Link>
                        </td>
                        <td>
                          {art.image ? (
                            <span className="mono" style={{ color: '#22c55e', fontSize: '0.7rem' }}>YES</span>
                          ) : (
                            <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>NONE</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button
                            onClick={() => handleEdit(art)}
                            className="btn-brutal btn-sm"
                            style={{ padding: '0.3rem 0.65rem', fontSize: '0.7rem', marginRight: '0.4rem' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(artId, art.title)}
                            className="mono"
                            style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.3rem 0.65rem', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 800 }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
