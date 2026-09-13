import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  verifyAdmin,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  getMembers,
  createMember,
  updateMember,
  deleteMember
} from '../services/api';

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
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'news' | 'events' | 'certificates' | 'members'

  // Common Feedback Message
  const [message, setMessage] = useState({ text: '', type: '' });

  // 1. Articles State
  const [articles, setArticles] = useState([]);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [articleForm, setArticleForm] = useState({
    title: '',
    slug: '',
    category: 'ANNOUNCEMENT',
    author: 'Executive Council',
    summary: '',
    image: '',
    content: ''
  });

  // 2. Events State
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'WORKSHOP',
    date: '',
    time: '2:00 PM - 4:00 PM',
    venue: 'Seminar Hall 317, Top Floor, CSE Deptt., JMIT',
    mode: 'In-Person',
    speaker: '',
    registrationLink: '',
    description: '',
    status: 'UPCOMING'
  });

  // 3. Certificates State
  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [certSearch, setCertSearch] = useState('');
  const [editingCertId, setEditingCertId] = useState(null);
  const [certForm, setCertForm] = useState({
    certificateId: '',
    studentName: '',
    rollNumber: '',
    eventOrDomain: 'Full Stack Web Development Track',
    roleOrRank: 'Certificate of Excellence',
    track: 'Web Engineering',
    issueDate: new Date().toISOString().split('T')[0]
  });

  // 4. Members State
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberForm, setMemberForm] = useState({
    name: '',
    role: '',
    department: 'B.Tech CSE • JMIT Radaur',
    tier: 'exec',
    domain: 'General',
    bio: '',
    avatar: '/assets/avatar-placeholder.png',
    github: '',
    linkedin: '',
    email: '',
    order: 10
  });

  useEffect(() => {
    const savedPass = localStorage.getItem(ADMIN_PASS_STORAGE_KEY);
    if (savedPass) {
      verifyAdmin(savedPass)
        .then(() => {
          setIsAuthenticated(true);
          loadAllData(savedPass);
        })
        .catch(() => {
          const viteSecret = import.meta.env.VITE_ADMIN_SECRET_KEY;
          if (viteSecret && savedPass === viteSecret) {
            setIsAuthenticated(true);
            loadAllData(savedPass);
          } else {
            localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
            localStorage.removeItem(ADMIN_STORAGE_KEY);
            setIsAuthenticated(false);
          }
        });
    }
  }, []);

  const getStoredKey = () => {
    return localStorage.getItem(ADMIN_PASS_STORAGE_KEY) || passcode || '';
  };

  const loadAllData = (key) => {
    const adminKey = key || getStoredKey();
    fetchArticlesList();
    fetchEventsList();
    fetchCertificatesList(adminKey);
    fetchMembersList();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsVerifying(true);

    const cleanPasscode = passcode.trim();

    try {
      await verifyAdmin(cleanPasscode);
      localStorage.setItem(ADMIN_STORAGE_KEY, "granted");
      localStorage.setItem(ADMIN_PASS_STORAGE_KEY, cleanPasscode);
      setIsAuthenticated(true);
      loadAllData(cleanPasscode);
    } catch (err) {
      const viteSecret = import.meta.env.VITE_ADMIN_SECRET_KEY;
      if (viteSecret && cleanPasscode === viteSecret) {
        localStorage.setItem(ADMIN_STORAGE_KEY, "granted");
        localStorage.setItem(ADMIN_PASS_STORAGE_KEY, cleanPasscode);
        setIsAuthenticated(true);
        loadAllData(cleanPasscode);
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

  /* ==========================================================================
     1. ARTICLES HANDLERS
     ========================================================================== */
  const fetchArticlesList = () => {
    setArticlesLoading(true);
    getArticles(1, '', 50, true)
      .then(res => {
        if (res) {
          const list = Array.isArray(res.data) ? res.data : (res.data?.articles || (Array.isArray(res) ? res : []));
          setArticles(list);
        }
      })
      .catch(err => console.error('Failed to load articles:', err))
      .finally(() => setArticlesLoading(false));
  };

  const handleArticleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!articleForm.title || !articleForm.content) {
      setMessage({ text: 'Title and content are required for articles.', type: 'error' });
      return;
    }

    const adminKey = getStoredKey();
    const payload = {
      ...articleForm,
      image: articleForm.image || '',
      coverImage: articleForm.image || '',
      tags: [articleForm.category, 'CodeLABS', 'JMIT']
    };

    try {
      if (editingArticleId) {
        await updateArticle(editingArticleId, payload, adminKey);
        setMessage({ text: 'Article updated successfully!', type: 'success' });
      } else {
        await createArticle(payload, adminKey);
        setMessage({ text: 'Article published successfully!', type: 'success' });
      }
      resetArticleForm();
      fetchArticlesList();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to save article.', type: 'error' });
    }
  };

  const handleEditArticle = (art) => {
    setEditingArticleId(art._id || art.customId);
    setArticleForm({
      title: art.title || '',
      slug: art.slug || art.customId || '',
      category: getArticleTag(art),
      author: art.author || 'Executive Council',
      summary: art.summary || '',
      image: art.image || art.coverImage || '',
      content: art.content || ''
    });
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    const adminKey = getStoredKey();
    setArticles(prev => prev.filter(a => a._id !== id && a.customId !== id));

    try {
      await deleteArticle(id, adminKey);
      setMessage({ text: 'Article deleted successfully.', type: 'success' });
      fetchArticlesList();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to delete article.', type: 'error' });
      fetchArticlesList();
    }
  };

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArticleForm({
      title: '',
      slug: '',
      category: 'ANNOUNCEMENT',
      author: 'Executive Council',
      summary: '',
      image: '',
      content: ''
    });
  };

  const handleBannerFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Please select a valid image file.', type: 'error' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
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
        const optimized = canvas.toDataURL('image/jpeg', 0.88);
        setArticleForm(prev => ({ ...prev, image: optimized }));
        setMessage({ text: `Image "${file.name}" attached successfully!`, type: 'success' });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  /* ==========================================================================
     2. EVENTS HANDLERS
     ========================================================================== */
  const fetchEventsList = () => {
    setEventsLoading(true);
    getEvents(true)
      .then(res => {
        if (res && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data.events || []);
          setEvents(list);
        }
      })
      .catch(err => console.error('Failed to load events:', err))
      .finally(() => setEventsLoading(false));
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!eventForm.title || !eventForm.description) {
      setMessage({ text: 'Event title and description are required.', type: 'error' });
      return;
    }

    const adminKey = getStoredKey();
    try {
      if (editingEventId) {
        await updateEvent(editingEventId, eventForm, adminKey);
        setMessage({ text: 'Event updated successfully!', type: 'success' });
      } else {
        await createEvent(eventForm, adminKey);
        setMessage({ text: 'Event created and scheduled successfully!', type: 'success' });
      }
      resetEventForm();
      fetchEventsList();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || err.message || 'Failed to save event.', type: 'error' });
    }
  };

  const handleEditEvent = (evt) => {
    setEditingEventId(evt._id);
    setEventForm({
      title: evt.title || '',
      category: evt.category || 'WORKSHOP',
      date: evt.date ? (String(evt.date).includes('T') ? new Date(evt.date).toISOString().split('T')[0] : evt.date) : '',
      time: evt.time || '',
      venue: evt.venue || evt.location || '',
      mode: evt.mode || 'In-Person',
      speaker: evt.speaker || '',
      registrationLink: evt.registrationLink || evt.registrationUrl || '',
      description: evt.description || '',
      status: evt.status || 'UPCOMING'
    });
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    const adminKey = getStoredKey();
    setEvents(prev => prev.filter(e => e._id !== id));

    try {
      await deleteEvent(id, adminKey);
      setMessage({ text: 'Event removed successfully.', type: 'success' });
      fetchEventsList();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || err.message || 'Failed to delete event.', type: 'error' });
      fetchEventsList();
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventForm({
      title: '',
      category: 'WORKSHOP',
      date: '',
      time: '2:00 PM - 4:00 PM',
      venue: 'Seminar Hall 317, Top Floor, CSE Deptt., JMIT',
      mode: 'In-Person',
      speaker: '',
      registrationLink: '',
      description: '',
      status: 'UPCOMING'
    });
  };

  /* ==========================================================================
     3. CERTIFICATES HANDLERS
     ========================================================================== */
  const fetchCertificatesList = (key) => {
    const adminKey = key || getStoredKey();
    if (!adminKey) return;

    setCertificatesLoading(true);
    getCertificates('', 'all', adminKey)
      .then(res => {
        if (res && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data.certificates || []);
          setCertificates(list);
        }
      })
      .catch(err => console.error('Failed to load certificates:', err))
      .finally(() => setCertificatesLoading(false));
  };

  const generateAutoCertId = () => {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const newId = `CL-${year}-CERT-${rand}`;
    setCertForm(prev => ({ ...prev, certificateId: newId }));
  };

  const handleCertSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!certForm.certificateId || !certForm.studentName || !certForm.eventOrDomain) {
      setMessage({ text: 'Certificate ID, Student Name, and Event are required.', type: 'error' });
      return;
    }

    const adminKey = getStoredKey();
    try {
      if (editingCertId) {
        await updateCertificate(editingCertId, certForm, adminKey);
        setMessage({ text: 'Certificate updated successfully!', type: 'success' });
      } else {
        await createCertificate(certForm, adminKey);
        setMessage({ text: `Certificate ${certForm.certificateId} issued successfully!`, type: 'success' });
      }
      resetCertForm();
      fetchCertificatesList(adminKey);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || err.message || 'Failed to issue certificate.', type: 'error' });
    }
  };

  const handleEditCert = (cert) => {
    setEditingCertId(cert._id);
    setCertForm({
      certificateId: cert.certificateId || '',
      studentName: cert.studentName || '',
      rollNumber: cert.rollNumber || '',
      eventOrDomain: cert.eventOrDomain || '',
      roleOrRank: cert.roleOrRank || 'Certificate of Excellence',
      track: cert.track || '',
      issueDate: cert.issueDate ? new Date(cert.issueDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    });
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm('Are you sure you want to revoke/delete this certificate?')) return;
    const adminKey = getStoredKey();
    setCertificates(prev => prev.filter(c => c._id !== id));

    try {
      await deleteCertificate(id, adminKey);
      setMessage({ text: 'Certificate revoked and deleted.', type: 'success' });
      fetchCertificatesList(adminKey);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to delete certificate.', type: 'error' });
      fetchCertificatesList(adminKey);
    }
  };

  const resetCertForm = () => {
    setEditingCertId(null);
    setCertForm({
      certificateId: '',
      studentName: '',
      rollNumber: '',
      eventOrDomain: 'Full Stack Web Development Track',
      roleOrRank: 'Certificate of Excellence',
      track: 'Web Engineering',
      issueDate: new Date().toISOString().split('T')[0]
    });
  };

  /* ==========================================================================
     4. MEMBERS & ROSTER HANDLERS
     ========================================================================== */
  const fetchMembersList = () => {
    setMembersLoading(true);
    getMembers('all', true)
      .then(res => {
        if (res && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data.members || []);
          setMembers(list);
        }
      })
      .catch(err => console.error('Failed to load members in admin:', err))
      .finally(() => setMembersLoading(false));
  };

  const handleMemberSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!memberForm.name || !memberForm.role) {
      setMessage({ text: 'Member name and role are required.', type: 'error' });
      return;
    }

    const adminKey = getStoredKey();
    try {
      if (editingMemberId) {
        await updateMember(editingMemberId, memberForm, adminKey);
        setMessage({ text: 'Member profile updated successfully!', type: 'success' });
      } else {
        await createMember(memberForm, adminKey);
        setMessage({ text: `Member "${memberForm.name}" added to roster!`, type: 'success' });
      }
      resetMemberForm();
      fetchMembersList();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to save member profile.', type: 'error' });
    }
  };

  const handleEditMember = (mem) => {
    setEditingMemberId(mem._id);
    setMemberForm({
      name: mem.name || '',
      role: mem.role || '',
      department: mem.department || 'B.Tech CSE • JMIT Radaur',
      tier: mem.tier || 'exec',
      domain: mem.domain || 'General',
      bio: mem.bio || '',
      avatar: mem.avatar || '/assets/avatar-placeholder.png',
      github: mem.github || '',
      linkedin: mem.linkedin || '',
      email: mem.email || '',
      order: mem.order !== undefined ? mem.order : 10
    });
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Are you sure you want to remove this member profile?')) return;
    const adminKey = getStoredKey();
    setMembers(prev => prev.filter(m => m._id !== id));

    try {
      await deleteMember(id, adminKey);
      setMessage({ text: 'Member removed from roster.', type: 'success' });
      fetchMembersList();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to remove member.', type: 'error' });
      fetchMembersList();
    }
  };

  const resetMemberForm = () => {
    setEditingMemberId(null);
    setMemberForm({
      name: '',
      role: '',
      department: 'B.Tech CSE • JMIT Radaur',
      tier: 'exec',
      domain: 'General',
      bio: '',
      avatar: '/assets/avatar-placeholder.png',
      github: '',
      linkedin: '',
      email: '',
      order: 10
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
              Enter the <code>ADMIN_SECRET_KEY</code> environment secret to manage news dispatches, events calendar, member roster, and certificate verification.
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

  // 2. Authenticated Multi-Module Studio
  return (
    <main className="section" style={{ paddingTop: '3.5rem', paddingBottom: '4.5rem' }}>
      <div className="container">
        {/* Studio Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="mono text-accent" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
              VERIFIED EXECUTIVE STUDIO
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 400, color: '#faf9f5', margin: '0.25rem 0' }}>
              CodeLABS Management Suite
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Unified governance for Articles, Events Calendar, Member Roster, and Public Credential Verification.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <Link to="/verify" className="btn-outline btn-sm">
              Verify Portal &rarr;
            </Link>
            <button type="button" onClick={handleLogout} className="btn-outline btn-sm" style={{ color: 'var(--accent-red-bright)' }}>
              Lock Studio
            </button>
          </div>
        </div>

        {/* Tab Selector Navigation */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          paddingBottom: '0.75rem',
          marginBottom: '2rem',
          overflowX: 'auto'
        }}>
          <button
            type="button"
            onClick={() => { setActiveTab('home'); setMessage({ text: '', type: '' }); }}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-pill)',
              border: activeTab === 'home' ? '1px solid var(--accent-red-bright)' : '1px solid transparent',
              background: activeTab === 'home' ? 'rgba(188, 54, 62, 0.18)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'home' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}
          >
            Studio Overview
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('news'); setMessage({ text: '', type: '' }); }}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-pill)',
              border: activeTab === 'news' ? '1px solid var(--accent-red-bright)' : '1px solid transparent',
              background: activeTab === 'news' ? 'rgba(188, 54, 62, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'news' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}
          >
            News &amp; Dispatches ({articles.length})
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('events'); setMessage({ text: '', type: '' }); }}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-pill)',
              border: activeTab === 'events' ? '1px solid var(--accent-red-bright)' : '1px solid transparent',
              background: activeTab === 'events' ? 'rgba(188, 54, 62, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'events' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}
          >
            Events &amp; Sprints ({events.length})
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('members'); setMessage({ text: '', type: '' }); }}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-pill)',
              border: activeTab === 'members' ? '1px solid var(--accent-red-bright)' : '1px solid transparent',
              background: activeTab === 'members' ? 'rgba(188, 54, 62, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'members' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}
          >
            Members &amp; Roster ({members.length})
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('certificates'); setMessage({ text: '', type: '' }); }}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-pill)',
              border: activeTab === 'certificates' ? '1px solid var(--accent-red-bright)' : '1px solid transparent',
              background: activeTab === 'certificates' ? 'rgba(188, 54, 62, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'certificates' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}
          >
            Certificates &amp; Credentials ({certificates.length})
          </button>
        </div>

        {/* Global Feedback Alert */}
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

        {/* ====================================================================
            TAB 0: STUDIO OVERVIEW / HOME HUB
            ==================================================================== */}
        {activeTab === 'home' && (
          <div>
            {/* Welcome Hero Panel */}
            <div className="claude-card" style={{ padding: '2.5rem 2rem', marginBottom: '2rem', background: 'linear-gradient(180deg, rgba(28,28,26,0.9) 0%, rgba(20,20,19,0.95) 100%)', border: '1px solid rgba(188, 54, 62, 0.25)' }}>
              <span className="mono text-accent" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                EXECUTIVE CONTROL CENTER
              </span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.75rem, 3.5vw, 2.3rem)', color: '#faf9f5', margin: '0.35rem 0 0.75rem', fontWeight: 400 }}>
                Welcome to CodeLABS Studio
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '680px', lineHeight: 1.6, margin: 0 }}>
                Select an operational domain below to publish official news dispatches, schedule engineering events, update the member roster, or issue verified credentials.
              </p>
            </div>

            {/* 4-Module Management Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.5rem', marginBottom: '2.25rem' }}>
              
              {/* Module 1: Newsroom */}
              <div className="claude-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                      01 / NEWSROOM
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.7rem' }}>
                      {articles.length} Articles
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: '#faf9f5', fontWeight: 500, marginBottom: '0.6rem' }}>
                    Official Newsroom &amp; Articles
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                    Draft, edit, publish, or remove community announcements, cohort recruitment notifications, and technical dispatches.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('news'); setMessage({ text: '', type: '' }); }}
                  className="btn-white"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Manage Newsroom &rarr;
                </button>
              </div>

              {/* Module 2: Events */}
              <div className="claude-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                      02 / EVENTS
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.7rem' }}>
                      {events.length} Events
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: '#faf9f5', fontWeight: 500, marginBottom: '0.6rem' }}>
                    Events, Workshops &amp; Sprints
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                    Schedule competitions, bootcamps, and technical workshops with live venue details and Google Form registration links.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('events'); setMessage({ text: '', type: '' }); }}
                  className="btn-white"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Manage Events &rarr;
                </button>
              </div>

              {/* Module 3: Members */}
              <div className="claude-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                      03 / ROSTER
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.7rem' }}>
                      {members.length} Members
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: '#faf9f5', fontWeight: 500, marginBottom: '0.6rem' }}>
                    Leadership &amp; Member Roster
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                    Update faculty advisors, executive council officers, and domain leads with real-time MongoDB database persistence.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('members'); setMessage({ text: '', type: '' }); }}
                  className="btn-white"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Manage Members &rarr;
                </button>
              </div>

              {/* Module 4: Certificates */}
              <div className="claude-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                      04 / CREDENTIALS
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.7rem' }}>
                      {certificates.length} Records
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: '#faf9f5', fontWeight: 500, marginBottom: '0.6rem' }}>
                    Certificate Verification &amp; Issuance
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                    Issue cryptographically referenceable completion certificates and verify credentials live via the public verification portal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('certificates'); setMessage({ text: '', type: '' }); }}
                  className="btn-white"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Manage Certificates &rarr;
                </button>
              </div>

            </div>

            {/* Quick System Footnote */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', background: 'rgba(255,255,255,0.02)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)' }}>
              <div className="mono text-muted" style={{ fontSize: '0.78rem' }}>
                Database: Connected to MongoDB Atlas &bull; JMIT Radaur
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span className="mono" style={{ fontSize: '0.75rem', color: '#4ade80' }}>
                  &bull; Systems Operational
                </span>
                <Link to="/verify" target="_blank" className="btn-outline btn-sm" style={{ fontSize: '0.72rem', padding: '0.25rem 0.6rem' }}>
                  Public Verify Portal &rarr;
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 1: NEWS & DISPATCHES
            ==================================================================== */}
        {activeTab === 'news' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
              <button
                type="button"
                onClick={() => { setActiveTab('home'); setMessage({ text: '', type: '' }); }}
                className="btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem' }}
              >
                &larr; Studio Overview
              </button>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>/</span>
              <span className="mono text-muted" style={{ fontSize: '0.76rem', textTransform: 'uppercase' }}>
                Newsroom &amp; Dispatches
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: '2.5rem' }}>
            <div className="claude-card" style={{ padding: '2rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5', marginBottom: '1.5rem' }}>
                {editingArticleId ? 'Edit Article' : 'Draft New Dispatch'}
              </h2>

              <form onSubmit={handleArticleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    ARTICLE TITLE *
                  </label>
                  <input 
                    type="text" 
                    value={articleForm.title} 
                    onChange={e => setArticleForm(p => ({
                      ...p,
                      title: e.target.value,
                      ...(!editingArticleId ? { slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') } : {})
                    }))} 
                    placeholder="e.g. Fall 2026 Cohort Kickoff Announcement"
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.92rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      CATEGORY
                    </label>
                    <select 
                      value={articleForm.category} 
                      onChange={e => setArticleForm(p => ({ ...p, category: e.target.value }))}
                      style={{ width: '100%', padding: '0.75rem 1rem', background: '#1c1c1a', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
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
                      value={articleForm.author} 
                      onChange={e => setArticleForm(p => ({ ...p, author: e.target.value }))} 
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>
                </div>

                {/* Banner Upload */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    BANNER IMAGE
                  </label>
                  {articleForm.image ? (
                    <div style={{ position: 'relative', borderRadius: 'var(--radius-card-sm)', overflow: 'hidden', border: 'var(--border-subtle)', background: '#141413' }}>
                      <img src={articleForm.image} alt="Preview" style={{ width: '100%', maxHeight: '160px', objectFit: 'cover', display: 'block' }} onError={(e) => { e.target.src = '/assets/banner.png'; }} />
                      <button type="button" onClick={() => setArticleForm(p => ({ ...p, image: '' }))} className="btn-outline btn-sm" style={{ position: 'absolute', top: '8px', right: '8px', color: 'var(--accent-red-bright)', background: 'rgba(20,20,19,0.85)' }}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="article-banner-input" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.2rem', background: 'rgba(255, 255, 255, 0.03)', border: '1px dashed rgba(255, 255, 255, 0.2)', borderRadius: 'var(--radius-card-sm)', cursor: 'pointer', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#faf9f5' }}>Upload Banner from Device</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>PNG, JPG, WebP auto-optimized</span>
                      </label>
                      <input type="file" id="article-banner-input" accept="image/*" style={{ display: 'none' }} onChange={handleBannerFileUpload} />
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    SUMMARY
                  </label>
                  <textarea 
                    value={articleForm.summary} 
                    onChange={e => setArticleForm(p => ({ ...p, summary: e.target.value }))} 
                    rows="2"
                    placeholder="Brief 1-2 sentence lead overview..."
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    CONTENT (MARKDOWN) *
                  </label>
                  <textarea 
                    value={articleForm.content} 
                    onChange={e => setArticleForm(p => ({ ...p, content: e.target.value }))} 
                    rows="9"
                    required
                    placeholder="Draft your dispatch in Markdown..."
                    style={{ width: '100%', padding: '0.85rem 1rem', background: '#121211', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', fontFamily: 'var(--font-mono)', lineHeight: 1.6, outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button type="submit" className="btn-white" style={{ flex: 1, justifyContent: 'center' }}>
                    {editingArticleId ? 'Update Article' : 'Publish Dispatch'} &rarr;
                  </button>
                  {editingArticleId && (
                    <button type="button" onClick={resetArticleForm} className="btn-outline">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Published Articles */}
            <div className="claude-card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5' }}>
                  Published Dispatches ({articles.length})
                </h2>
                <button type="button" onClick={fetchArticlesList} className="dark-pill" style={{ cursor: 'pointer' }}>
                  Refresh
                </button>
              </div>

              {articlesLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>Loading...</div>
              ) : articles.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>No published articles yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '580px', overflowY: 'auto' }}>
                  {articles.map(art => (
                    <div key={art._id || art.customId} style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.02)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.02rem', fontWeight: 400, color: '#faf9f5', lineHeight: 1.3 }}>
                            {art.title}
                          </h4>
                          <span className="dark-pill" style={{ fontSize: '0.62rem', flexShrink: 0 }}>
                            {getArticleTag(art)}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.2rem' }}>
                          <button type="button" onClick={() => handleEditArticle(art)} className="btn-outline btn-sm" style={{ padding: '0.22rem 0.6rem', fontSize: '0.72rem' }}>Edit</button>
                          <button type="button" onClick={() => handleDeleteArticle(art._id || art.customId)} className="btn-outline btn-sm" style={{ padding: '0.22rem 0.6rem', fontSize: '0.72rem', color: 'var(--accent-red-bright)' }}>Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            </div>
          </div>
        )}



        {/* ====================================================================
            TAB 2: EVENTS & SPRINTS
            ==================================================================== */}
        {activeTab === 'events' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
              <button
                type="button"
                onClick={() => { setActiveTab('home'); setMessage({ text: '', type: '' }); }}
                className="btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem' }}
              >
                &larr; Studio Overview
              </button>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>/</span>
              <span className="mono text-muted" style={{ fontSize: '0.76rem', textTransform: 'uppercase' }}>
                Events &amp; Sprints
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: '2.5rem' }}>
            <div className="claude-card" style={{ padding: '2rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5', marginBottom: '1.5rem' }}>
                {editingEventId ? 'Edit Event' : 'Schedule New Event / Sprint'}
              </h2>

              <form onSubmit={handleEventSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    EVENT TITLE *
                  </label>
                  <input 
                    type="text" 
                    value={eventForm.title} 
                    onChange={e => setEventForm(p => ({ ...p, title: e.target.value }))} 
                    placeholder="e.g. CodeWars: Engineering Day Coding Competition"
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.92rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      CATEGORY
                    </label>
                    <select 
                      value={eventForm.category} 
                      onChange={e => setEventForm(p => ({ ...p, category: e.target.value }))}
                      style={{ width: '100%', padding: '0.75rem 1rem', background: '#1c1c1a', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    >
                      <option value="WORKSHOP">WORKSHOP</option>
                      <option value="HACKATHON">HACKATHON</option>
                      <option value="COMPETITION">COMPETITION</option>
                      <option value="TECH TALK">TECH TALK</option>
                      <option value="BOOTCAMP">BOOTCAMP</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      STATUS
                    </label>
                    <select 
                      value={eventForm.status} 
                      onChange={e => setEventForm(p => ({ ...p, status: e.target.value }))}
                      style={{ width: '100%', padding: '0.75rem 1rem', background: '#1c1c1a', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    >
                      <option value="UPCOMING">UPCOMING</option>
                      <option value="REGISTRATION OPEN">REGISTRATION OPEN</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="POSTPONED">POSTPONED</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      EVENT DATE
                    </label>
                    <input 
                      type="date" 
                      value={eventForm.date} 
                      onChange={e => setEventForm(p => ({ ...p, date: e.target.value }))} 
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      TIME / DURATION
                    </label>
                    <input 
                      type="text" 
                      value={eventForm.time} 
                      onChange={e => setEventForm(p => ({ ...p, time: e.target.value }))} 
                      placeholder="e.g. 2:00 PM - 4:00 PM"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      VENUE / LOCATION
                    </label>
                    <input 
                      type="text" 
                      value={eventForm.venue} 
                      onChange={e => setEventForm(p => ({ ...p, venue: e.target.value }))} 
                      placeholder="317, Top Floor, CSE Deptt., JMIT"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      SPEAKER / HOST
                    </label>
                    <input 
                      type="text" 
                      value={eventForm.speaker} 
                      onChange={e => setEventForm(p => ({ ...p, speaker: e.target.value }))} 
                      placeholder="e.g. CodeLABS Leads / Guest Mentor"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    REGISTRATION LINK (OPTIONAL)
                  </label>
                  <input 
                    type="url" 
                    value={eventForm.registrationLink} 
                    onChange={e => setEventForm(p => ({ ...p, registrationLink: e.target.value }))} 
                    placeholder="https://forms.gle/..."
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    EVENT DESCRIPTION *
                  </label>
                  <textarea 
                    value={eventForm.description} 
                    onChange={e => setEventForm(p => ({ ...p, description: e.target.value }))} 
                    rows="4"
                    required
                    placeholder="Detailed agenda, requirements, and key takeaways..."
                    style={{ width: '100%', padding: '0.85rem 1rem', background: '#121211', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', lineHeight: 1.5, outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button type="submit" className="btn-white" style={{ flex: 1, justifyContent: 'center' }}>
                    {editingEventId ? 'Update Event' : 'Publish & Schedule Event'} &rarr;
                  </button>
                  {editingEventId && (
                    <button type="button" onClick={resetEventForm} className="btn-outline">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Scheduled Events List */}
            <div className="claude-card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5' }}>
                  Scheduled Events ({events.length})
                </h2>
                <button type="button" onClick={fetchEventsList} className="dark-pill" style={{ cursor: 'pointer' }}>
                  Refresh
                </button>
              </div>

              {eventsLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>Loading...</div>
              ) : events.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
                  No published events. Public events page will display "Events Calendar Under Planning".
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '580px', overflowY: 'auto' }}>
                  {events.map(evt => (
                    <div key={evt._id} style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.02)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.02rem', fontWeight: 400, color: '#faf9f5' }}>
                          {evt.title}
                        </h4>
                        <span className="dark-pill" style={{ fontSize: '0.62rem', flexShrink: 0 }}>
                          {evt.category}
                        </span>
                      </div>
                      <div className="mono text-muted" style={{ fontSize: '0.75rem' }}>
                        {evt.date ? new Date(evt.date).toLocaleDateString() : 'Date TBA'} &bull; {evt.venue || 'CSE Deptt.'}
                      </div>
                      <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.35rem' }}>
                        <button type="button" onClick={() => handleEditEvent(evt)} className="btn-outline btn-sm" style={{ padding: '0.22rem 0.6rem', fontSize: '0.72rem' }}>Edit</button>
                        <button type="button" onClick={() => handleDeleteEvent(evt._id)} className="btn-outline btn-sm" style={{ padding: '0.22rem 0.6rem', fontSize: '0.72rem', color: 'var(--accent-red-bright)' }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            </div>
          </div>
        )}


        {/* ====================================================================
            TAB 3: MEMBERS & ROSTER
            ==================================================================== */}
        {activeTab === 'members' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
              <button
                type="button"
                onClick={() => { setActiveTab('home'); setMessage({ text: '', type: '' }); }}
                className="btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem' }}
              >
                &larr; Studio Overview
              </button>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>/</span>
              <span className="mono text-muted" style={{ fontSize: '0.76rem', textTransform: 'uppercase' }}>
                Leadership &amp; Member Roster
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: '2.5rem' }}>
            <div className="claude-card" style={{ padding: '2rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5', marginBottom: '1.5rem' }}>
                {editingMemberId ? 'Edit Member Profile' : 'Add New Member to Roster'}
              </h2>

              <form onSubmit={handleMemberSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      FULL NAME *
                    </label>
                    <input 
                      type="text" 
                      value={memberForm.name} 
                      onChange={e => setMemberForm(p => ({ ...p, name: e.target.value }))} 
                      placeholder="e.g. Sourav Dhiman"
                      required
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.92rem', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      TIER / CATEGORY
                    </label>
                    <select 
                      value={memberForm.tier} 
                      onChange={e => setMemberForm(p => ({ ...p, tier: e.target.value }))}
                      style={{ width: '100%', padding: '0.75rem 1rem', background: '#1c1c1a', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    >
                      <option value="mentor">Faculty Advisor / Mentor</option>
                      <option value="exec">Executive Council</option>
                      <option value="lead">Domain Lead</option>
                      <option value="member">Core Member</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    ROLE / TITLE *
                  </label>
                  <input 
                    type="text" 
                    value={memberForm.role} 
                    onChange={e => setMemberForm(p => ({ ...p, role: e.target.value }))} 
                    placeholder="e.g. President, Co-Founder & Head of Domain: Full Stack"
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.92rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      DEPARTMENT / YEAR
                    </label>
                    <input 
                      type="text" 
                      value={memberForm.department} 
                      onChange={e => setMemberForm(p => ({ ...p, department: e.target.value }))} 
                      placeholder="e.g. B.Tech CSE • 3rd Year"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      DISPLAY ORDER
                    </label>
                    <input 
                      type="number" 
                      value={memberForm.order} 
                      onChange={e => setMemberForm(p => ({ ...p, order: Number(e.target.value) }))} 
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    BIO / DIRECTIVE
                  </label>
                  <textarea 
                    value={memberForm.bio} 
                    onChange={e => setMemberForm(p => ({ ...p, bio: e.target.value }))} 
                    rows="3"
                    placeholder="Brief description of responsibilities and technical focus..."
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      AVATAR IMAGE URL
                    </label>
                    <input 
                      type="text" 
                      value={memberForm.avatar} 
                      onChange={e => setMemberForm(p => ({ ...p, avatar: e.target.value }))} 
                      placeholder="/assets/sourav-dhiman.png"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      GITHUB PROFILE URL
                    </label>
                    <input 
                      type="text" 
                      value={memberForm.github} 
                      onChange={e => setMemberForm(p => ({ ...p, github: e.target.value }))} 
                      placeholder="https://github.com/..."
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    LINKEDIN PROFILE URL
                  </label>
                  <input 
                    type="text" 
                    value={memberForm.linkedin} 
                    onChange={e => setMemberForm(p => ({ ...p, linkedin: e.target.value }))} 
                    placeholder="https://www.linkedin.com/in/..."
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button type="submit" className="btn-white" style={{ flex: 1, justifyContent: 'center' }}>
                    {editingMemberId ? 'Update Member' : 'Add to Member Roster'} &rarr;
                  </button>
                  {editingMemberId && (
                    <button type="button" onClick={resetMemberForm} className="btn-outline">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Members Roster List */}
            <div className="claude-card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5' }}>
                  Current Roster ({members.length})
                </h2>
                <button type="button" onClick={fetchMembersList} className="dark-pill" style={{ cursor: 'pointer' }}>
                  Refresh
                </button>
              </div>

              {membersLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>Loading roster...</div>
              ) : members.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>No members registered yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '580px', overflowY: 'auto' }}>
                  {members.map(mem => (
                    <div key={mem._id} style={{ padding: '0.9rem', background: 'rgba(255, 255, 255, 0.02)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: '#1c1c1a', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <img 
                          src={mem.avatar || "/assets/avatar-placeholder.png"} 
                          alt={mem.name} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(mem.name) + "&background=1e1e1c&color=faf9f5"; }}
                        />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4 style={{ color: '#faf9f5', fontSize: '0.95rem', fontWeight: 600 }}>{mem.name}</h4>
                          <span className="dark-pill" style={{ fontSize: '0.62rem', flexShrink: 0 }}>
                            {mem.tier?.toUpperCase()}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {mem.role}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
                          <button type="button" onClick={() => handleEditMember(mem)} className="btn-outline btn-sm" style={{ padding: '0.2rem 0.55rem', fontSize: '0.7rem' }}>Edit</button>
                          <button type="button" onClick={() => handleDeleteMember(mem._id)} className="btn-outline btn-sm" style={{ padding: '0.2rem 0.55rem', fontSize: '0.7rem', color: 'var(--accent-red-bright)' }}>Remove</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            </div>
          </div>
        )}



        {/* ====================================================================
            TAB 4: CERTIFICATES & CREDENTIALS
            ==================================================================== */}
        {activeTab === 'certificates' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
              <button
                type="button"
                onClick={() => { setActiveTab('home'); setMessage({ text: '', type: '' }); }}
                className="btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem' }}
              >
                &larr; Studio Overview
              </button>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>/</span>
              <span className="mono text-muted" style={{ fontSize: '0.76rem', textTransform: 'uppercase' }}>
                Certificates &amp; Credentials
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: '2.5rem' }}>
            <div className="claude-card" style={{ padding: '2rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5', marginBottom: '1.5rem' }}>
                {editingCertId ? 'Edit Certificate Record' : 'Issue Verified Certificate'}
              </h2>

              <form onSubmit={handleCertSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      CERTIFICATE ID *
                    </label>
                    <button type="button" onClick={generateAutoCertId} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem' }}>
                      Auto-Generate ID
                    </button>
                  </div>
                  <input 
                    type="text" 
                    value={certForm.certificateId} 
                    onChange={e => setCertForm(p => ({ ...p, certificateId: e.target.value }))} 
                    placeholder="e.g. CL-2026-FSD-042"
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      STUDENT NAME *
                    </label>
                    <input 
                      type="text" 
                      value={certForm.studentName} 
                      onChange={e => setCertForm(p => ({ ...p, studentName: e.target.value }))} 
                      placeholder="e.g. John Doe"
                      required
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      ROLL NUMBER / ID
                    </label>
                    <input 
                      type="text" 
                      value={certForm.rollNumber} 
                      onChange={e => setCertForm(p => ({ ...p, rollNumber: e.target.value }))} 
                      placeholder="e.g. 1221045"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    EVENT OR DOMAIN *
                  </label>
                  <input 
                    type="text" 
                    value={certForm.eventOrDomain} 
                    onChange={e => setCertForm(p => ({ ...p, eventOrDomain: e.target.value }))} 
                    placeholder="e.g. CodeWars 2026 / Full Stack Web Track"
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      RECOGNITION / ROLE
                    </label>
                    <input 
                      type="text" 
                      value={certForm.roleOrRank} 
                      onChange={e => setCertForm(p => ({ ...p, roleOrRank: e.target.value }))} 
                      placeholder="e.g. Winner / 1st Runner Up / Participant"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                      SPECIALIZATION / TRACK
                    </label>
                    <input 
                      type="text" 
                      value={certForm.track} 
                      onChange={e => setCertForm(p => ({ ...p, track: e.target.value }))} 
                      placeholder="e.g. Web Engineering / AI-ML"
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    ISSUE DATE
                  </label>
                  <input 
                    type="date" 
                    value={certForm.issueDate} 
                    onChange={e => setCertForm(p => ({ ...p, issueDate: e.target.value }))} 
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255, 255, 255, 0.04)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', color: '#faf9f5', fontSize: '0.88rem', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button type="submit" className="btn-white" style={{ flex: 1, justifyContent: 'center' }}>
                    {editingCertId ? 'Update Record' : 'Issue Verified Credential'} &rarr;
                  </button>
                  {editingCertId && (
                    <button type="button" onClick={resetCertForm} className="btn-outline">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Issued Certificates List */}
            <div className="claude-card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 400, color: '#faf9f5' }}>
                  Issued Records ({certificates.length})
                </h2>
                <button type="button" onClick={() => fetchCertificatesList()} className="dark-pill" style={{ cursor: 'pointer' }}>
                  Refresh
                </button>
              </div>

              {/* Search Filter */}
              <input 
                type="text" 
                placeholder="Filter by name or certificate ID..." 
                value={certSearch}
                onChange={e => setCertSearch(e.target.value)}
                style={{ width: '100%', padding: '0.6rem 0.85rem', marginBottom: '1rem', background: 'rgba(255, 255, 255, 0.03)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-pill)', color: '#ffffff', fontSize: '0.82rem', outline: 'none' }}
              />

              {certificatesLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>Loading records...</div>
              ) : certificates.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>No certificates issued yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '520px', overflowY: 'auto' }}>
                  {certificates
                    .filter(c => {
                      const q = certSearch.toLowerCase();
                      return !q || c.studentName?.toLowerCase().includes(q) || c.certificateId?.toLowerCase().includes(q);
                    })
                    .map(cert => (
                      <div key={cert._id} style={{ padding: '0.9rem', background: 'rgba(255, 255, 255, 0.02)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <div>
                            <div style={{ color: '#faf9f5', fontWeight: 600, fontSize: '0.95rem' }}>
                              {cert.studentName}
                            </div>
                            <div className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                              ID: {cert.certificateId} {cert.rollNumber ? `• Roll: ${cert.rollNumber}` : ''}
                            </div>
                          </div>
                          <span className="mono" style={{ fontSize: '0.68rem', color: '#4ade80', background: 'rgba(34, 197, 94, 0.12)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                            VERIFIED
                          </span>
                        </div>

                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {cert.eventOrDomain} &bull; <span style={{ color: 'var(--accent-red-bright)' }}>{cert.roleOrRank}</span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.35rem' }}>
                          <Link to={`/verify/${cert.certificateId}`} target="_blank" className="btn-outline btn-sm" style={{ padding: '0.2rem 0.55rem', fontSize: '0.7rem' }}>
                            View Badge &rarr;
                          </Link>
                          <button type="button" onClick={() => handleEditCert(cert)} className="btn-outline btn-sm" style={{ padding: '0.2rem 0.55rem', fontSize: '0.7rem' }}>
                            Edit
                          </button>
                          <button type="button" onClick={() => handleDeleteCert(cert._id)} className="btn-outline btn-sm" style={{ padding: '0.2rem 0.55rem', fontSize: '0.7rem', color: 'var(--accent-red-bright)' }}>
                            Revoke
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}


