import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Quill from 'quill';
import { getArticles, createArticle, updateArticle, deleteArticle } from '../services/api';

const ADMIN_STORAGE_KEY = 'codelabs_mern_admin_key';
const VALID_KEY = 'CodeLABS2026';

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState(sessionStorage.getItem(ADMIN_STORAGE_KEY) || '');
  const [isAuth, setIsAuth] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [articles, setArticles] = useState([]);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [image, setImage] = useState('');
  const [feedback, setFeedback] = useState('');

  const quillRef = useRef(null);
  const quillInstance = useRef(null);

  useEffect(() => {
    if (adminKey === VALID_KEY || adminKey === 'codelabs2026' || adminKey === 'ImperiumAirways2025') {
      setIsAuth(true);
      loadArticlesList();
    }
  }, [adminKey]);

  useEffect(() => {
    if (isAuth && quillRef.current && !quillInstance.current) {
      quillInstance.current = new Quill(quillRef.current, {
        theme: 'snow',
        placeholder: 'Compose technical article, announcement, or sprint notes here...',
        modules: {
          toolbar: [
            [{ 'header': [1, 2, 3, 4, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'align': [] }],
            ['blockquote', 'code-block'],
            ['link'],
            ['clean']
          ]
        }
      });
    }
  }, [isAuth]);

  const loadArticlesList = () => {
    getArticles(1, '', 50)
      .then(res => {
        if (res?.data) setArticles(res.data);
      })
      .catch(err => console.error('Error loading articles from MongoDB:', err));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === VALID_KEY || passwordInput === 'codelabs2026' || passwordInput === 'ImperiumAirways2025') {
      sessionStorage.setItem(ADMIN_STORAGE_KEY, passwordInput);
      setAdminKey(passwordInput);
      setIsAuth(true);
      setLoginError('');
    } else {
      setLoginError('Incorrect administrative access key');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    setAdminKey('');
    setIsAuth(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => setImage(evt.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const contentHtml = quillInstance.current ? quillInstance.current.root.innerHTML : '';

    if (!title.trim() || !contentHtml.trim()) {
      alert('Please provide title and content.');
      return;
    }

    try {
      if (editId) {
        await updateArticle(editId, { title, content: contentHtml, image }, adminKey);
        setFeedback('Article updated in MongoDB in-place!');
      } else {
        await createArticle({ title, content: contentHtml, image }, adminKey);
        setFeedback('New dispatch published to MongoDB!');
      }

      setTimeout(() => setFeedback(''), 3500);
      resetForm();
      loadArticlesList();
    } catch (err) {
      alert('Error saving to MongoDB: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleEdit = (art) => {
    setEditId(art.customId || art._id);
    setTitle(art.title || '');
    setImage(art.image || '');
    if (quillInstance.current) {
      quillInstance.current.root.innerHTML = art.content || '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (artId) => {
    if (window.confirm('Are you sure you want to permanently delete this article from MongoDB?')) {
      try {
        await deleteArticle(artId, adminKey);
        if (editId === artId) resetForm();
        loadArticlesList();
        setFeedback('Article permanently deleted from MongoDB!');
        setTimeout(() => setFeedback(''), 3000);
      } catch (err) {
        alert('Delete failed: ' + err.message);
      }
    }
  };

  const resetForm = () => {
    setEditId(null);
    setTitle('');
    setImage('');
    if (quillInstance.current) {
      quillInstance.current.root.innerHTML = '';
    }
  };

  if (!isAuth) {
    return (
      <main className="section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bold)', boxShadow: 'var(--shadow-black-lg)', padding: '2.5rem 2rem', width: '100%', maxWidth: '420px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', justifyContent: 'center' }}>
            <img src="/assets/logo.png" alt="CodeLABS Logo" style={{ height: '38px', width: 'auto', border: '1px solid var(--border-bold)', padding: '2px', background: '#000' }} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.2rem', color: '#fff' }}>CodeLABS</div>
              <div className="mono" style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>MERN ADMIN PORTAL</div>
            </div>
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem', textAlign: 'center' }}>Administrator Access</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', textAlign: 'center', marginBottom: '1.5rem' }}>Enter authorization key to manage MongoDB dispatches.</p>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="mono" style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Access Key:</label>
              <input 
                type="password" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter access password..." 
                required 
                style={{ width: '100%', padding: '0.75rem', background: 'rgba(6, 8, 12, 0.9)', border: '1px solid var(--border-bold)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', outline: 'none' }} 
              />
            </div>
            <button type="submit" className="btn-brutal" style={{ width: '100%', padding: '0.75rem' }}>Authenticate &rarr;</button>
            {loginError && (
              <p className="mono text-accent" style={{ fontSize: '0.75rem', fontWeight: 800, marginTop: '1rem', textAlign: 'center' }}>{loginError}</p>
            )}
          </form>
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link to="/news" className="mono text-muted" style={{ fontSize: '0.72rem', textDecoration: 'none' }}>&larr; Back to Newsroom</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container" style={{ padding: '2.5rem 1.25rem 4rem', position: 'relative', zIndex: 10 }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="section-eyebrow">MONGODB DISPATCHES ENGINE</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, color: '#fff' }}>Admin Dashboard</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/news" className="btn-brutal btn-dark btn-sm">View Public Feed &rarr;</Link>
          <button onClick={handleLogout} className="btn-brutal btn-sm" style={{ background: '#000', borderColor: 'var(--accent-red)' }}>Logout</button>
        </div>
      </div>

      {feedback && (
        <div style={{ background: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', color: '#4ade80', padding: '0.75rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 800, marginBottom: '1.5rem' }}>
          ✓ {feedback}
        </div>
      )}

      {/* Editor Card */}
      <div style={{ background: 'var(--bg-card)', backdropFilter: 'blur(8px)', border: '1px solid var(--border-bold)', boxShadow: 'var(--shadow-black)', padding: '1.75rem', marginBottom: '2.5rem' }}>
        {editId && (
          <div style={{ background: 'rgba(255, 32, 38, 0.12)', border: '1px solid var(--accent-red)', padding: '0.75rem 1rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="mono text-accent" style={{ fontWeight: 900, fontSize: '0.75rem' }}>MODE: EDITING EXISTING MONGODB ARTICLE</span>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem', marginTop: '2px' }}>ID: {editId}</div>
            </div>
            <button onClick={resetForm} className="btn-brutal btn-dark btn-sm" style={{ padding: '0.35rem 0.75rem', fontSize: '0.7rem' }}>Cancel Edit &times;</button>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-dim)', paddingBottom: '0.75rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>
            {editId ? 'Edit Dispatch' : 'Compose New Dispatch'}
          </h2>
          {editId && (
            <button onClick={resetForm} className="mono text-accent" style={{ background: 'none', border: 'none', fontSize: '0.75rem', cursor: 'pointer' }}>+ Compose New Instead</button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="mono" style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>DISPATCH HEADLINE (TITLE):</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="Type article headline..." 
              required 
              style={{ width: '100%', padding: '0.85rem', background: 'rgba(6, 8, 12, 0.9)', border: '1px solid var(--border-bold)', color: '#fff', fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, outline: 'none' }} 
            />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label className="mono" style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>DISPATCH BODY &amp; FORMATTING:</label>
            <div ref={quillRef} style={{ minHeight: '280px' }}></div>
          </div>

          <div style={{ marginBottom: '1.5rem', background: 'rgba(6, 8, 12, 0.7)', border: '1px solid var(--border-dim)', padding: '1.25rem' }}>
            <label className="mono" style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>FEATURED COVER IMAGE (OPTIONAL):</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }} />
            
            {image && (
              <div style={{ marginTop: '1rem' }}>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent-red-bright)', fontWeight: 800, marginBottom: '0.35rem' }}>COVER IMAGE PREVIEW:</div>
                <div style={{ width: '100%', maxWidth: '320px', height: '180px', border: '1px solid var(--border-bold)', background: '#000', overflow: 'hidden' }}>
                  <img src={image} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <button type="button" onClick={() => setImage('')} className="mono" style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.72rem', fontWeight: 800, marginTop: '0.5rem', cursor: 'pointer' }}>&times; Remove Cover Image</button>
              </div>
            )}
          </div>

          <button type="submit" className="btn-brutal" style={{ padding: '0.85rem 2.2rem' }}>
            {editId ? 'Save Changes to MongoDB &rarr;' : 'Publish Dispatch to MongoDB &rarr;'}
          </button>
        </form>
      </div>

      {/* Dispatches List */}
      <div style={{ background: 'var(--bg-card)', backdropFilter: 'blur(8px)', border: '1px solid var(--border-bold)', boxShadow: 'var(--shadow-black)', padding: '1.75rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: '#fff', marginBottom: '1.25rem' }}>
          Published MongoDB Dispatches ({articles.length})
        </h2>

        {articles.length === 0 ? (
          <p className="mono text-muted" style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.85rem' }}>No dispatches currently stored in MongoDB.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', width: '60px' }}>Cover</th>
                  <th style={{ textAlign: 'left' }}>Headline</th>
                  <th style={{ textAlign: 'left', width: '140px' }}>Date</th>
                  <th style={{ textAlign: 'right', width: '160px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.map(art => {
                  const artId = art.customId || art._id;
                  return (
                    <tr key={artId}>
                      <td>
                        <div style={{ width: '44px', height: '32px', background: '#000', border: '1px solid var(--border-bold)', overflow: 'hidden' }}>
                          <img src={art.image || '/assets/logo.png'} alt="Cover" style={{ width: '100%', height: '100%', objectFit: art.image ? 'cover' : 'contain', padding: art.image ? '0' : '2px' }} />
                        </div>
                      </td>
                      <td><strong style={{ color: '#fff' }}>{art.title}</strong></td>
                      <td className="mono" style={{ fontSize: '0.75rem' }}>{new Date(art.date).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button onClick={() => handleEdit(art)} className="mono text-accent" style={{ background: 'none', border: 'none', fontWeight: 800, marginRight: '0.85rem', cursor: 'pointer' }}>Edit</button>
                        <button onClick={() => handleDelete(artId)} className="mono" style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 800, cursor: 'pointer' }}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
