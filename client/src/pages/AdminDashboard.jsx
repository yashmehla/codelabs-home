import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getArticles,
  getArticleById,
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

import { setPageSEO } from '../utils/seo';
import MarkdownRenderer from '../components/MarkdownRenderer';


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
  const [isSubmittingArticle, setIsSubmittingArticle] = useState(false);
  const [articleContentTab, setArticleContentTab] = useState('write'); // 'write' | 'preview'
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
  const [isSubmittingEvent, setIsSubmittingEvent] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'WORKSHOP',
    date: '',
    time: '',
    venue: 'Seminar Hall 317, Top Floor, CSE Deptt., JMIT',
    mode: 'In-Person',
    speaker: '',
    registrationLink: '',
    portalUrl: '',
    description: '',
    status: 'UPCOMING'
  });

  // 3. Certificates State
  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [isSubmittingCert, setIsSubmittingCert] = useState(false);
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
  const [isSubmittingMember, setIsSubmittingMember] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);

  const [memberForm, setMemberForm] = useState({
    name: '',
    role: '',
    department: 'B.Tech CSE • JMIT Radaur',
    tier: 'exec',
    tiers: ['exec'],
    domain: 'General',
    bio: '',
    avatar: '/assets/avatar-placeholder.png',
    github: '',
    linkedin: '',
    email: '',
    order: 10
  });

  useEffect(() => {
    setPageSEO({
      title: 'Operations & Administration Portal',
      description: 'CodeLABS internal management and editorial dashboard.',
      path: '/admin'
    });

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

    if (isSubmittingArticle) return;
    setIsSubmittingArticle(true);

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
    } finally {
      setIsSubmittingArticle(false);
    }
  };


  const handleEditArticle = async (art) => {
    const targetId = art._id || art.customId;
    setEditingArticleId(targetId);
    setArticleContentTab('write');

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

    // Ensure full content is fetched from API if absent in memory
    if ((!art.content || typeof art.content !== 'string' || art.content.trim() === '') && targetId) {
      try {
        const res = await getArticleById(targetId, true);
        const data = res?.data || res?.article || res;
        if (data) {
          setArticleForm(prev => ({
            ...prev,
            title: data.title || prev.title,
            slug: data.slug || data.customId || prev.slug,
            category: getArticleTag(data) || prev.category,
            author: data.author || prev.author,
            summary: data.summary || prev.summary,
            image: data.image || data.coverImage || prev.image,
            content: data.content || data.body || prev.content || ''
          }));
        }
      } catch (err) {
        console.error('Failed to fetch full article details for edit:', err);
      }
    }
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

    if (isSubmittingEvent) return;
    setIsSubmittingEvent(true);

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
    } finally {
      setIsSubmittingEvent(false);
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
      portalUrl: evt.portalUrl || '',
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
      time: '',
      venue: 'Seminar Hall 317, Top Floor, CSE Deptt., JMIT',
      mode: 'In-Person',
      speaker: '',
      registrationLink: '',
      portalUrl: '',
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

    if (isSubmittingCert) return;
    setIsSubmittingCert(true);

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
    } finally {
      setIsSubmittingCert(false);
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

    if (isSubmittingMember) return;
    setIsSubmittingMember(true);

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
    } finally {
      setIsSubmittingMember(false);
    }
  };


  const toggleMemberTag = (tagId) => {
    setMemberForm(prev => {
      const currentTiers = Array.isArray(prev.tiers) && prev.tiers.length > 0 
        ? [...prev.tiers] 
        : [prev.tier || 'exec'];
      
      let updatedTiers;
      if (currentTiers.includes(tagId)) {
        updatedTiers = currentTiers.filter(t => t !== tagId);
        if (updatedTiers.length === 0) updatedTiers = [tagId]; // Maintain at least one tag
      } else {
        updatedTiers = [...currentTiers, tagId];
      }

      return {
        ...prev,
        tiers: updatedTiers,
        tier: updatedTiers[0] || 'exec'
      };
    });
  };

  const handleEditMember = (mem) => {
    setEditingMemberId(mem._id);
    const initialTiers = Array.isArray(mem.tiers) && mem.tiers.length > 0
      ? mem.tiers
      : (mem.tier ? [mem.tier] : ['exec']);

    setMemberForm({
      name: mem.name || '',
      role: mem.role || '',
      department: mem.department || 'B.Tech CSE • JMIT Radaur',
      tier: mem.tier || initialTiers[0] || 'exec',
      tiers: initialTiers,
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
      tiers: ['exec'],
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

            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.65rem' }}>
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
    <main className="section" style={{ paddingTop: '1.75rem', paddingBottom: '3rem' }}>
      <div className="container" style={{ maxWidth: '1200px' }}>
        {/* Studio Top Bar - Compact */}
        <div className="admin-header-compact">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-red-bright)', boxShadow: '0 0 8px var(--accent-red-bright)' }}></div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' }}>
                  CodeLABS Studio
                </h1>
                <span className="dark-pill" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem' }}>
                  EXECUTIVE SUITE
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', margin: '0.1rem 0 0' }}>
                Articles, Events Calendar, Member Roster &amp; Credentials
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Link to="/verify" target="_blank" className="btn-outline btn-sm" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}>
              Public Verify &rarr;
            </Link>
            <button type="button" onClick={handleLogout} className="btn-outline btn-sm" style={{ color: 'var(--accent-red-bright)', fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}>
              Lock
            </button>
          </div>
        </div>

        {/* Tab Selector Navigation - Compact Pill Bar */}
        <div className="admin-tabs-nav">
          <button
            type="button"
            onClick={() => { setActiveTab('home'); setMessage({ text: '', type: '' }); }}
            className={`admin-tab-btn ${activeTab === 'home' ? 'active' : ''}`}
          >
            Overview
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('news'); setMessage({ text: '', type: '' }); }}
            className={`admin-tab-btn ${activeTab === 'news' ? 'active' : ''}`}
          >
            News &amp; Dispatches <span className="admin-tab-count">{articles.length}</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('events'); setMessage({ text: '', type: '' }); }}
            className={`admin-tab-btn ${activeTab === 'events' ? 'active' : ''}`}
          >
            Events &amp; Sprints <span className="admin-tab-count">{events.length}</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('members'); setMessage({ text: '', type: '' }); }}
            className={`admin-tab-btn ${activeTab === 'members' ? 'active' : ''}`}
          >
            Members &amp; Roster <span className="admin-tab-count">{members.length}</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('certificates'); setMessage({ text: '', type: '' }); }}
            className={`admin-tab-btn ${activeTab === 'certificates' ? 'active' : ''}`}
          >
            Certificates <span className="admin-tab-count">{certificates.length}</span>
          </button>
        </div>

        {/* Global Feedback Alert */}
        {message.text && (
          <div style={{
            padding: '0.65rem 1rem',
            borderRadius: 'var(--radius-card-sm)',
            marginBottom: '1.25rem',
            background: message.type === 'success' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            border: message.type === 'success' ? '1px solid rgba(34, 197, 94, 0.35)' : '1px solid rgba(239, 68, 68, 0.35)',
            color: message.type === 'success' ? '#4ade80' : '#f87171',
            fontSize: '0.82rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>{message.text}</span>
            <button type="button" onClick={() => setMessage({ text: '', type: '' })} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '0.9rem' }}>&times;</button>
          </div>
        )}

        {/* ====================================================================
            TAB 0: STUDIO OVERVIEW / HOME HUB (COMPACT)
            ==================================================================== */}
        {activeTab === 'home' && (
          <div>
            {/* 4-Module Compact Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              
              {/* Module 1: Newsroom */}
              <div className="admin-card-compact" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                      01 / NEWSROOM
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}>
                      {articles.length} Articles
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 500, marginBottom: '0.35rem' }}>
                    Newsroom &amp; Articles
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.45, marginBottom: '1rem' }}>
                    Publish announcements, recruitment notices, and technical dispatches.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('news'); setMessage({ text: '', type: '' }); }}
                  className="btn-white btn-sm"
                  style={{ width: '100%', justifyContent: 'center', padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                >
                  Manage News &rarr;
                </button>
              </div>

              {/* Module 2: Events */}
              <div className="admin-card-compact" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                      02 / EVENTS
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}>
                      {events.length} Events
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 500, marginBottom: '0.35rem' }}>
                    Events &amp; Sprints
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.45, marginBottom: '1rem' }}>
                    Schedule competitions, bootcamps, and technical workshops.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('events'); setMessage({ text: '', type: '' }); }}
                  className="btn-white btn-sm"
                  style={{ width: '100%', justifyContent: 'center', padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                >
                  Manage Events &rarr;
                </button>
              </div>

              {/* Module 3: Members */}
              <div className="admin-card-compact" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                      03 / ROSTER
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}>
                      {members.length} Members
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 500, marginBottom: '0.35rem' }}>
                    Member Roster
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.45, marginBottom: '1rem' }}>
                    Update advisors, council officers, and domain leads in MongoDB.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('members'); setMessage({ text: '', type: '' }); }}
                  className="btn-white btn-sm"
                  style={{ width: '100%', justifyContent: 'center', padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                >
                  Manage Roster &rarr;
                </button>
              </div>

              {/* Module 4: Certificates */}
              <div className="admin-card-compact" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className="mono text-accent" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                      04 / CREDENTIALS
                    </span>
                    <span className="dark-pill" style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}>
                      {certificates.length} Records
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 500, marginBottom: '0.35rem' }}>
                    Certificates
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.45, marginBottom: '1rem' }}>
                    Issue verified credentials and manage public verification IDs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('certificates'); setMessage({ text: '', type: '' }); }}
                  className="btn-white btn-sm"
                  style={{ width: '100%', justifyContent: 'center', padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                >
                  Manage Credentials &rarr;
                </button>
              </div>

            </div>

            {/* Compact System Footer Bar */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.015)', border: 'var(--border-subtle)', borderRadius: 'var(--radius-card-sm)' }}>
              <div className="mono text-muted" style={{ fontSize: '0.74rem' }}>
                DB: MongoDB Atlas &bull; JMIT Radaur
              </div>
              <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                <span className="mono" style={{ fontSize: '0.72rem', color: '#4ade80' }}>
                  &bull; Systems Online
                </span>
                <Link to="/verify" target="_blank" className="btn-outline btn-sm" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}>
                  Verification Portal &rarr;
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 1: NEWS & DISPATCHES (COMPACT)
            ==================================================================== */}
        {activeTab === 'news' && (
          <div className="admin-split-grid">
            {/* Form */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  {editingArticleId ? 'Edit Article' : 'Draft Dispatch'}
                </h2>
                {editingArticleId && (
                  <button type="button" onClick={resetArticleForm} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem' }}>
                    + New
                  </button>
                )}
              </div>

              <form onSubmit={handleArticleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="admin-form-group">
                  <label className="admin-label">ARTICLE TITLE *</label>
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
                    className="admin-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">CATEGORY</label>
                    <select 
                      value={articleForm.category} 
                      onChange={e => setArticleForm(p => ({ ...p, category: e.target.value }))}
                      className="admin-select"
                      style={{ background: '#10151f' }}
                    >
                      <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
                      <option value="RECRUITMENT">RECRUITMENT</option>
                      <option value="ENGINEERING">ENGINEERING</option>
                      <option value="EVENT">EVENT</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">AUTHOR</label>
                    <input 
                      type="text" 
                      value={articleForm.author} 
                      onChange={e => setArticleForm(p => ({ ...p, author: e.target.value }))} 
                      className="admin-input"
                    />
                  </div>
                </div>

                {/* Banner Upload */}
                <div className="admin-form-group">
                  <label className="admin-label">BANNER IMAGE</label>
                  {articleForm.image ? (
                    <div style={{ position: 'relative', borderRadius: 'var(--radius-card-sm)', overflow: 'hidden', border: 'var(--border-subtle)', background: '#080f1c' }}>
                      <img src={articleForm.image} alt="Preview" style={{ width: '100%', maxHeight: '110px', objectFit: 'cover', display: 'block' }} onError={(e) => { e.target.src = '/assets/banner.png'; }} />
                      <button type="button" onClick={() => setArticleForm(p => ({ ...p, image: '' }))} className="btn-outline btn-sm" style={{ position: 'absolute', top: '6px', right: '6px', color: 'var(--accent-red-bright)', background: 'rgba(7,13,23,0.9)', padding: '0.15rem 0.45rem', fontSize: '0.68rem' }}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="article-banner-input" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.65rem', background: 'rgba(255, 255, 255, 0.025)', border: '1px dashed rgba(255, 255, 255, 0.18)', borderRadius: 'var(--radius-card-sm)', cursor: 'pointer', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-primary)' }}>Upload Banner (PNG, JPG, WebP)</span>
                      </label>
                      <input type="file" id="article-banner-input" accept="image/*" style={{ display: 'none' }} onChange={handleBannerFileUpload} />
                    </div>
                  )}
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">SUMMARY</label>
                  <textarea 
                    value={articleForm.summary} 
                    onChange={e => setArticleForm(p => ({ ...p, summary: e.target.value }))} 
                    rows="2"
                    placeholder="Brief 1-2 sentence lead overview..."
                    className="admin-textarea"
                  />
                </div>

                <div className="admin-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                    <label className="admin-label">CONTENT (MARKDOWN) *</label>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button
                        type="button"
                        onClick={() => setArticleContentTab('write')}
                        style={{
                          cursor: 'pointer',
                          padding: '0.15rem 0.45rem',
                          fontSize: '0.68rem',
                          borderRadius: '4px',
                          border: '1px solid var(--border-subtle)',
                          background: articleContentTab === 'write' ? '#f1f7fe' : 'transparent',
                          color: articleContentTab === 'write' ? '#0b1524' : 'var(--text-secondary)',
                          fontWeight: articleContentTab === 'write' ? 600 : 400
                        }}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setArticleContentTab('preview')}
                        style={{
                          cursor: 'pointer',
                          padding: '0.15rem 0.45rem',
                          fontSize: '0.68rem',
                          borderRadius: '4px',
                          border: '1px solid var(--border-subtle)',
                          background: articleContentTab === 'preview' ? '#f1f7fe' : 'transparent',
                          color: articleContentTab === 'preview' ? '#0b1524' : 'var(--text-secondary)',
                          fontWeight: articleContentTab === 'preview' ? 600 : 400
                        }}
                      >
                        Preview
                      </button>
                    </div>
                  </div>

                  {articleContentTab === 'write' ? (
                    <textarea 
                      value={articleForm.content} 
                      onChange={e => setArticleForm(p => ({ ...p, content: e.target.value }))} 
                      rows="8"
                      required
                      placeholder="Draft your dispatch in Markdown (# Heading, **bold**, [link](https://...), `code`, - bullet list, etc.)..."
                      className="admin-textarea"
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', lineHeight: 1.5 }}
                    />
                  ) : (
                    <div 
                      style={{ 
                        padding: '0.85rem 1rem', 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid rgba(255,255,255,0.09)', 
                        borderRadius: 'var(--radius-card-sm)', 
                        minHeight: '180px', 
                        maxHeight: '320px', 
                        overflowY: 'auto' 
                      }}
                    >
                      {articleForm.content ? (
                        <MarkdownRenderer content={articleForm.content} />
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                          Nothing to preview yet. Switch to Write tab to type markdown.
                        </span>
                      )}
                    </div>
                  )}
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    Full Markdown supported: headings (<code>#</code>), bold (<code>**text**</code>), links (<code>[text](url)</code>), code blocks (<code>```</code>), quotes (<code>&gt;</code>), and lists.
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button 
                    type="submit" 
                    disabled={isSubmittingArticle}
                    className="btn-white btn-sm" 
                    style={{ 
                      flex: 1, 
                      justifyContent: 'center', 
                      padding: '0.55rem',
                      opacity: isSubmittingArticle ? 0.7 : 1,
                      cursor: isSubmittingArticle ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isSubmittingArticle ? (
                      <span>{editingArticleId ? 'Updating Dispatch...' : 'Publishing Dispatch...'}</span>
                    ) : (
                      <span>{editingArticleId ? 'Update Article' : 'Publish Dispatch'} &rarr;</span>
                    )}
                  </button>
                  {editingArticleId && (
                    <button 
                      type="button" 
                      onClick={resetArticleForm} 
                      disabled={isSubmittingArticle}
                      className="btn-outline btn-sm" 
                      style={{ padding: '0.55rem 0.85rem' }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

            </div>

            {/* Published Articles List */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  Published ({articles.length})
                </h3>
                <button type="button" onClick={fetchArticlesList} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                  Refresh
                </button>
              </div>

              {articlesLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>Loading...</div>
              ) : articles.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>No articles published yet.</div>
              ) : (
                <div className="admin-list-container">
                  {articles.map(art => (
                    <div key={art._id || art.customId} className="admin-item-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.45rem' }}>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '0.94rem', fontWeight: 400, color: 'var(--text-primary)', lineHeight: 1.3, margin: 0 }}>
                          {art.title}
                        </h4>
                        <span className="dark-pill" style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem', flexShrink: 0 }}>
                          {getArticleTag(art)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.45rem' }}>
                        <button type="button" onClick={() => handleEditArticle(art)} className="btn-outline btn-sm" style={{ padding: '0.18rem 0.45rem', fontSize: '0.68rem' }}>Edit</button>
                        <button type="button" onClick={() => handleDeleteArticle(art._id || art.customId)} className="btn-outline btn-sm" style={{ padding: '0.18rem 0.45rem', fontSize: '0.68rem', color: 'var(--accent-red-bright)' }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: EVENTS & SPRINTS (COMPACT)
            ==================================================================== */}
        {activeTab === 'events' && (
          <div className="admin-split-grid">
            {/* Form */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  {editingEventId ? 'Edit Event' : 'Schedule Event / Sprint'}
                </h2>
                {editingEventId && (
                  <button type="button" onClick={resetEventForm} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem' }}>
                    + New
                  </button>
                )}
              </div>

              <form onSubmit={handleEventSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="admin-form-group">
                  <label className="admin-label">EVENT TITLE *</label>
                  <input 
                    type="text" 
                    value={eventForm.title} 
                    onChange={e => setEventForm(p => ({ ...p, title: e.target.value }))} 
                    placeholder="e.g. CodeWars: Engineering Day Coding Competition"
                    required
                    className="admin-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">CATEGORY</label>
                    <select 
                      value={eventForm.category} 
                      onChange={e => setEventForm(p => ({ ...p, category: e.target.value }))}
                      className="admin-select"
                      style={{ background: '#10151f' }}
                    >
                      <option value="WORKSHOP">WORKSHOP</option>
                      <option value="HACKATHON">HACKATHON</option>
                      <option value="COMPETITION">COMPETITION</option>
                      <option value="TECH TALK">TECH TALK</option>
                      <option value="BOOTCAMP">BOOTCAMP</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">STATUS</label>
                    <select 
                      value={eventForm.status} 
                      onChange={e => setEventForm(p => ({ ...p, status: e.target.value }))}
                      className="admin-select"
                      style={{ background: '#10151f' }}
                    >
                      <option value="UPCOMING">UPCOMING</option>
                      <option value="REGISTRATION OPEN">REGISTRATION OPEN</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="POSTPONED">POSTPONED</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="admin-label">EVENT DATE (OPTIONAL)</label>
                      {eventForm.date && (
                        <button 
                          type="button" 
                          onClick={() => setEventForm(p => ({ ...p, date: '' }))} 
                          style={{ background: 'none', border: 'none', color: '#d6454e', fontSize: '0.68rem', cursor: 'pointer', padding: 0 }}
                          title="Clear date to mark as Coming Soon / TBA"
                        >
                          Clear (Mark Soon)
                        </button>
                      )}
                    </div>
                    <input 
                      type="date" 
                      value={eventForm.date} 
                      onChange={e => setEventForm(p => ({ ...p, date: e.target.value }))} 
                      className="admin-input"
                    />
                    <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'block' }}>
                      {eventForm.date ? 'Scheduled date confirmed.' : 'Leave empty if date is not finalized (displays as SOON / TBA).'}
                    </span>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">TIME / DURATION (OPTIONAL)</label>
                    <input 
                      type="text" 
                      value={eventForm.time} 
                      onChange={e => setEventForm(p => ({ ...p, time: e.target.value }))} 
                      placeholder="e.g. 2:00 PM - 4:00 PM"
                      className="admin-input"
                    />
                    <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'block' }}>
                      Leave blank if time is not yet determined.
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">VENUE / LOCATION</label>
                    <input 
                      type="text" 
                      value={eventForm.venue} 
                      onChange={e => setEventForm(p => ({ ...p, venue: e.target.value }))} 
                      placeholder="Seminar Hall 317, CSE Deptt."
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">SPEAKER / HOST</label>
                    <input 
                      type="text" 
                      value={eventForm.speaker} 
                      onChange={e => setEventForm(p => ({ ...p, speaker: e.target.value }))} 
                      placeholder="e.g. CodeLABS Leads"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">REGISTRATION LINK (OPTIONAL)</label>
                    <input 
                      type="url" 
                      value={eventForm.registrationLink} 
                      onChange={e => setEventForm(p => ({ ...p, registrationLink: e.target.value }))} 
                      placeholder="https://forms.gle/..."
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">EVENT PORTAL / WEB URL (OPTIONAL)</label>
                    <input 
                      type="url" 
                      value={eventForm.portalUrl || ''} 
                      onChange={e => setEventForm(p => ({ ...p, portalUrl: e.target.value }))} 
                      placeholder="https://event.thecodelabs.org"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">EVENT DESCRIPTION *</label>
                  <textarea 
                    value={eventForm.description} 
                    onChange={e => setEventForm(p => ({ ...p, description: e.target.value }))} 
                    rows="3"
                    required
                    placeholder="Detailed agenda, requirements, and key takeaways..."
                    className="admin-textarea"
                    style={{ fontSize: '0.82rem', lineHeight: 1.45 }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button 
                    type="submit" 
                    disabled={isSubmittingEvent}
                    className="btn-white btn-sm" 
                    style={{ 
                      flex: 1, 
                      justifyContent: 'center', 
                      padding: '0.55rem',
                      opacity: isSubmittingEvent ? 0.7 : 1,
                      cursor: isSubmittingEvent ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isSubmittingEvent ? (
                      <span>{editingEventId ? 'Updating Event...' : 'Scheduling Event...'}</span>
                    ) : (
                      <span>{editingEventId ? 'Update Event' : 'Schedule Event'} &rarr;</span>
                    )}
                  </button>
                  {editingEventId && (
                    <button 
                      type="button" 
                      onClick={resetEventForm} 
                      disabled={isSubmittingEvent}
                      className="btn-outline btn-sm" 
                      style={{ padding: '0.55rem 0.85rem' }}
                    >
                      Cancel
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Scheduled Events List */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  Scheduled ({events.length})
                </h3>
                <button type="button" onClick={fetchEventsList} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                  Refresh
                </button>
              </div>

              {eventsLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>Loading...</div>
              ) : events.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>
                  No published events yet.
                </div>
              ) : (
                <div className="admin-list-container">
                  {events.map(evt => (
                    <div key={evt._id} className="admin-item-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.45rem' }}>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '0.94rem', fontWeight: 400, color: 'var(--text-primary)', margin: 0 }}>
                          {evt.title}
                        </h4>
                        <span className="dark-pill" style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem', flexShrink: 0 }}>
                          {evt.category}
                        </span>
                      </div>
                      <div className="mono text-muted" style={{ fontSize: '0.72rem', marginTop: '0.2rem' }}>
                        {evt.date && String(evt.date).trim() && !/coming\s*soon/i.test(String(evt.date))
                          ? new Date(evt.date).toLocaleDateString()
                          : 'Date: SOON / TBA'} &bull; {evt.venue || 'CSE Deptt.'}
                        {evt.portalUrl ? ' • [Portal Attached]' : ''}
                      </div>
                      <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.45rem' }}>
                        <button type="button" onClick={() => handleEditEvent(evt)} className="btn-outline btn-sm" style={{ padding: '0.18rem 0.45rem', fontSize: '0.68rem' }}>Edit</button>
                        <button type="button" onClick={() => handleDeleteEvent(evt._id)} className="btn-outline btn-sm" style={{ padding: '0.18rem 0.45rem', fontSize: '0.68rem', color: 'var(--accent-red-bright)' }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 3: MEMBERS & ROSTER (COMPACT)
            ==================================================================== */}
        {activeTab === 'members' && (
          <div className="admin-split-grid">
            {/* Form */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  {editingMemberId ? 'Edit Member Profile' : 'Add Member to Roster'}
                </h2>
                {editingMemberId && (
                  <button type="button" onClick={resetMemberForm} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem' }}>
                    + New
                  </button>
                )}
              </div>

              <form onSubmit={handleMemberSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">FULL NAME *</label>
                    <input 
                      type="text" 
                      value={memberForm.name} 
                      onChange={e => setMemberForm(p => ({ ...p, name: e.target.value }))} 
                      placeholder="e.g. Sourav Dhiman"
                      required
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">TIER / CATEGORY</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.15rem' }}>
                      {[
                        { id: 'exec', label: 'Executive Council' },
                        { id: 'head', label: 'Domain Head' },
                        { id: 'mentor', label: 'Faculty Mentor' },
                        { id: 'member', label: 'Core Member' }
                      ].map(tag => {
                        const active = (memberForm.tiers || []).includes(tag.id) || memberForm.tier === tag.id;
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => toggleMemberTag(tag.id)}
                            style={{
                              cursor: 'pointer',
                              padding: '0.3rem 0.55rem',
                              fontSize: '0.7rem',
                              borderRadius: '4px',
                              border: active ? '1px solid #f6f9fe' : '1px solid rgba(226, 238, 255, 0.16)',
                              background: active ? '#f6f9fe' : '#10151f',
                              color: active ? '#0f141e' : '#7f8ea3',
                              fontWeight: active ? 600 : 400,
                              transition: 'all 0.12s ease'
                            }}
                          >
                            {active ? '✓ ' : '+ '}{tag.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">ROLE / TITLE *</label>
                  <input 
                    type="text" 
                    value={memberForm.role} 
                    onChange={e => setMemberForm(p => ({ ...p, role: e.target.value }))} 
                    placeholder="e.g. President, Co-Founder & Head of Domain: Full Stack"
                    required
                    className="admin-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">DEPARTMENT / YEAR</label>
                    <input 
                      type="text" 
                      value={memberForm.department} 
                      onChange={e => setMemberForm(p => ({ ...p, department: e.target.value }))} 
                      placeholder="e.g. B.Tech CSE • 3rd Year"
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">DISPLAY ORDER</label>
                    <input 
                      type="number" 
                      value={memberForm.order} 
                      onChange={e => setMemberForm(p => ({ ...p, order: Number(e.target.value) }))} 
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">BIO / DIRECTIVE</label>
                  <textarea 
                    value={memberForm.bio} 
                    onChange={e => setMemberForm(p => ({ ...p, bio: e.target.value }))} 
                    rows="2"
                    placeholder="Brief description of responsibilities and technical focus..."
                    className="admin-textarea"
                    style={{ fontSize: '0.82rem' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">AVATAR URL</label>
                    <input 
                      type="text" 
                      value={memberForm.avatar} 
                      onChange={e => setMemberForm(p => ({ ...p, avatar: e.target.value }))} 
                      placeholder="/assets/avatar-placeholder.png"
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">GITHUB URL</label>
                    <input 
                      type="text" 
                      value={memberForm.github} 
                      onChange={e => setMemberForm(p => ({ ...p, github: e.target.value }))} 
                      placeholder="https://github.com/..."
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">LINKEDIN URL</label>
                  <input 
                    type="text" 
                    value={memberForm.linkedin} 
                    onChange={e => setMemberForm(p => ({ ...p, linkedin: e.target.value }))} 
                    placeholder="https://www.linkedin.com/in/..."
                    className="admin-input"
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button 
                    type="submit" 
                    disabled={isSubmittingMember}
                    className="btn-white btn-sm" 
                    style={{ 
                      flex: 1, 
                      justifyContent: 'center', 
                      padding: '0.55rem',
                      opacity: isSubmittingMember ? 0.7 : 1,
                      cursor: isSubmittingMember ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isSubmittingMember ? (
                      <span>{editingMemberId ? 'Updating Member...' : 'Saving to Roster...'}</span>
                    ) : (
                      <span>{editingMemberId ? 'Update Member' : 'Add to Roster'} &rarr;</span>
                    )}
                  </button>
                  {editingMemberId && (
                    <button 
                      type="button" 
                      onClick={resetMemberForm} 
                      disabled={isSubmittingMember}
                      className="btn-outline btn-sm" 
                      style={{ padding: '0.55rem 0.85rem' }}
                    >
                      Cancel
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Members Roster List */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  Roster ({members.length})
                </h3>
                <button type="button" onClick={fetchMembersList} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                  Refresh
                </button>
              </div>

              {membersLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>Loading roster...</div>
              ) : members.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>No members registered yet.</div>
              ) : (
                <div className="admin-list-container">
                  {members.map(mem => {
                    const activeTiers = Array.isArray(mem.tiers) && mem.tiers.length > 0 
                      ? mem.tiers 
                      : (mem.tier ? [mem.tier] : ['exec']);
                    return (
                      <div key={mem._id} className="admin-item-card" style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: '#0e1726', border: '1px solid rgba(186, 230, 253, 0.16)' }}>
                          <img 
                            src={mem.avatar || "/assets/avatar-placeholder.png"} 
                            alt={mem.name} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => { e.target.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(mem.name) + "&background=111621&color=f6f9fe"; }}
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.25rem' }}>
                            <h4 style={{ color: 'var(--text-primary)', fontSize: '0.88rem', fontWeight: 600, margin: 0 }}>{mem.name}</h4>
                            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                              {activeTiers.map((t, idx) => (
                                <span key={idx} className="dark-pill" style={{ fontSize: '0.55rem', padding: '0.08rem 0.35rem', flexShrink: 0 }}>
                                  {t === 'head' ? 'DOMAIN HEAD' : t === 'exec' ? 'EXECUTIVE' : t === 'mentor' ? 'MENTOR' : t.toUpperCase()}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {mem.role}
                          </div>
                          <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.35rem' }}>
                            <button type="button" onClick={() => handleEditMember(mem)} className="btn-outline btn-sm" style={{ padding: '0.15rem 0.45rem', fontSize: '0.68rem' }}>Edit</button>
                            <button type="button" onClick={() => handleDeleteMember(mem._id)} className="btn-outline btn-sm" style={{ padding: '0.15rem 0.45rem', fontSize: '0.68rem', color: 'var(--accent-red-bright)' }}>Remove</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 4: CERTIFICATES & CREDENTIALS (COMPACT)
            ==================================================================== */}
        {activeTab === 'certificates' && (
          <div className="admin-split-grid">
            {/* Form */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  {editingCertId ? 'Edit Certificate' : 'Issue Certificate'}
                </h2>
                {editingCertId && (
                  <button type="button" onClick={resetCertForm} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem' }}>
                    + New
                  </button>
                )}
              </div>

              <form onSubmit={handleCertSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="admin-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                    <label className="admin-label">CERTIFICATE ID *</label>
                    <button type="button" onClick={generateAutoCertId} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.65rem', padding: '0.1rem 0.45rem' }}>
                      Auto-Generate
                    </button>
                  </div>
                  <input 
                    type="text" 
                    value={certForm.certificateId} 
                    onChange={e => setCertForm(p => ({ ...p, certificateId: e.target.value }))} 
                    placeholder="e.g. CL-2026-FSD-042"
                    required
                    className="admin-input"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">STUDENT NAME *</label>
                    <input 
                      type="text" 
                      value={certForm.studentName} 
                      onChange={e => setCertForm(p => ({ ...p, studentName: e.target.value }))} 
                      placeholder="e.g. John Doe"
                      required
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">ROLL NUMBER / ID</label>
                    <input 
                      type="text" 
                      value={certForm.rollNumber} 
                      onChange={e => setCertForm(p => ({ ...p, rollNumber: e.target.value }))} 
                      placeholder="e.g. 1221045"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">EVENT OR DOMAIN *</label>
                  <input 
                    type="text" 
                    value={certForm.eventOrDomain} 
                    onChange={e => setCertForm(p => ({ ...p, eventOrDomain: e.target.value }))} 
                    placeholder="e.g. CodeWars 2026 / Full Stack Track"
                    required
                    className="admin-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div className="admin-form-group">
                    <label className="admin-label">RECOGNITION / ROLE</label>
                    <input 
                      type="text" 
                      value={certForm.roleOrRank} 
                      onChange={e => setCertForm(p => ({ ...p, roleOrRank: e.target.value }))} 
                      placeholder="e.g. Certificate of Excellence"
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">TRACK / SPECIALIZATION</label>
                    <input 
                      type="text" 
                      value={certForm.track} 
                      onChange={e => setCertForm(p => ({ ...p, track: e.target.value }))} 
                      placeholder="e.g. Web Engineering"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">ISSUE DATE</label>
                  <input 
                    type="date" 
                    value={certForm.issueDate} 
                    onChange={e => setCertForm(p => ({ ...p, issueDate: e.target.value }))} 
                    className="admin-input"
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button 
                    type="submit" 
                    disabled={isSubmittingCert}
                    className="btn-white btn-sm" 
                    style={{ 
                      flex: 1, 
                      justifyContent: 'center', 
                      padding: '0.55rem',
                      opacity: isSubmittingCert ? 0.7 : 1,
                      cursor: isSubmittingCert ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isSubmittingCert ? (
                      <span>{editingCertId ? 'Updating Record...' : 'Issuing Verified Credential...'}</span>
                    ) : (
                      <span>{editingCertId ? 'Update Record' : 'Issue Verified Credential'} &rarr;</span>
                    )}
                  </button>
                  {editingCertId && (
                    <button 
                      type="button" 
                      onClick={resetCertForm} 
                      disabled={isSubmittingCert}
                      className="btn-outline btn-sm" 
                      style={{ padding: '0.55rem 0.85rem' }}
                    >
                      Cancel
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Issued Certificates List */}
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  Issued Records ({certificates.length})
                </h3>
                <button type="button" onClick={() => fetchCertificatesList()} className="dark-pill" style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                  Refresh
                </button>
              </div>

              {/* Search Filter */}
              <input 
                type="text" 
                placeholder="Filter by name or ID..." 
                value={certSearch}
                onChange={e => setCertSearch(e.target.value)}
                className="admin-input"
                style={{ padding: '0.45rem 0.75rem', marginBottom: '0.75rem', fontSize: '0.8rem', borderRadius: 'var(--radius-pill)' }}
              />

              {certificatesLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>Loading records...</div>
              ) : certificates.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1.5rem 0' }}>No certificates issued yet.</div>
              ) : (
                <div className="admin-list-container">
                  {certificates
                    .filter(c => {
                      const q = certSearch.toLowerCase();
                      return !q || c.studentName?.toLowerCase().includes(q) || c.certificateId?.toLowerCase().includes(q);
                    })
                    .map(cert => (
                      <div key={cert._id} className="admin-item-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.45rem' }}>
                          <div>
                            <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.88rem' }}>
                              {cert.studentName}
                            </div>
                            <div className="mono text-muted" style={{ fontSize: '0.7rem' }}>
                              {cert.certificateId} {cert.rollNumber ? `• ${cert.rollNumber}` : ''}
                            </div>
                          </div>
                          <span className="mono" style={{ fontSize: '0.62rem', color: '#4ade80', background: 'rgba(34, 197, 94, 0.12)', padding: '0.15rem 0.4rem', borderRadius: '3px', flexShrink: 0 }}>
                            VERIFIED
                          </span>
                        </div>

                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                          {cert.eventOrDomain} &bull; <span style={{ color: 'var(--accent-red-bright)' }}>{cert.roleOrRank}</span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.35rem' }}>
                          <Link to={`/verify/${cert.certificateId}`} target="_blank" className="btn-outline btn-sm" style={{ padding: '0.15rem 0.45rem', fontSize: '0.68rem' }}>
                            View Badge &rarr;
                          </Link>
                          <button type="button" onClick={() => handleEditCert(cert)} className="btn-outline btn-sm" style={{ padding: '0.15rem 0.45rem', fontSize: '0.68rem' }}>
                            Edit
                          </button>
                          <button type="button" onClick={() => handleDeleteCert(cert._id)} className="btn-outline btn-sm" style={{ padding: '0.15rem 0.45rem', fontSize: '0.68rem', color: 'var(--accent-red-bright)' }}>
                            Revoke
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}


