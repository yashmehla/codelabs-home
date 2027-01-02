import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import { renderCertificateDataUrl } from '../components/CertificateSheet';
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
  bulkCreateCertificates,
  bulkUpdateCertificates,
  bulkDeleteCertificates,
  sendCertificateEmail,
  bulkSendCertificateEmails,
  updateCertificate,
  deleteCertificate,
  getMembersAdmin,
  createMember,
  updateMember,
  deleteMember,
  uploadMemberPhoto,
  deleteMemberPhoto,
  uploadArticleImage,
  deleteArticleImage,
  mergeMemberAvatar,
  loginAdmin,
  getSiteConfig,
  updateSiteConfig,
  uploadShowcaseLogo,
  getAdminMe,
  changeAdminPassword,
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser
} from '../services/api';

import { setPageSEO } from '../utils/seo';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { parseCertificateFile, downloadSampleCertXlsx } from '../utils/certSpreadsheet';
import { sanitizeUrl } from '../utils/safeUrl';


const ADMIN_STORAGE_KEY = "codelabs_admin_auth";
const PRESET_EVENT_CATEGORIES = ['WORKSHOP', 'HACKATHON', 'COMPETITION', 'TECH TALK', 'BOOTCAMP'];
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

const PERMISSION_OPTIONS = [
  { key: 'certificates', label: 'Certificate Generation' },
  { key: 'events', label: 'Events' },
  { key: 'members', label: 'Members List' },
  { key: 'news', label: 'News & Articles' },
  { key: 'operations', label: 'Operations (Ticker & Ribbons)' }
];

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [passcode, setPasscode] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'news' | 'events' | 'certificates' | 'members' | 'staff'

  // Accounts & Roles State (Superuser) + Self Password Change
  const [staffUsers, setStaffUsers] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [isSubmittingStaff, setIsSubmittingStaff] = useState(false);
  const [pendingStaffConfirm, setPendingStaffConfirm] = useState(false);
  const [staffForm, setStaffForm] = useState({
    username: '',
    displayName: '',
    password: '',
    roleLabel: 'Operator',
    permissions: ['news']
  });
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '', displayName: '' });
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  // Common Feedback Message
  const [message, setMessage] = useState({ text: '', type: '' });

  // 1. Articles State
  const [articles, setArticles] = useState([]);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [isSubmittingArticle, setIsSubmittingArticle] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadedBannerFileId, setUploadedBannerFileId] = useState('');
  const [deletingBanner, setDeletingBanner] = useState(false);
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
  const [isCustomEventCategory, setIsCustomEventCategory] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'WORKSHOP',
    date: '',
    time: '',
    venue: '',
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
  const [certBulkData, setCertBulkData] = useState(null);
  const [isBulkIssuing, setIsBulkIssuing] = useState(false);
  const [certSubTab, setCertSubTab] = useState('records');
  const [copiedApiHint, setCopiedApiHint] = useState(false);
  const [certSearch, setCertSearch] = useState('');
  const [certTypeFilter, setCertTypeFilter] = useState('all');
  const [certTrackFilter, setCertTrackFilter] = useState('all');
  const [selectedCertIds, setSelectedCertIds] = useState(() => new Set());
  const [bulkEditType, setBulkEditType] = useState('');
  const [bulkEditDate, setBulkEditDate] = useState('');
  const [bulkEditTrack, setBulkEditTrack] = useState('');
  const [bulkEditEvent, setBulkEditEvent] = useState('');
  const [bulkEditRole, setBulkEditRole] = useState('');
  const [bulkFeedback, setBulkFeedback] = useState({ text: '', type: '' });
  const [isBulkModifying, setIsBulkModifying] = useState(false);
  const [batchDownloadProgress, setBatchDownloadProgress] = useState(null);
  const [showBatchDownloadChoice, setShowBatchDownloadChoice] = useState(false);
  const [pendingRevoke, setPendingRevoke] = useState(null);
  const [sendingCertEmailId, setSendingCertEmailId] = useState('');
  const [isBulkSendingEmails, setIsBulkSendingEmails] = useState(false);
  const [editingCertId, setEditingCertId] = useState(null);
  const [certForm, setCertForm] = useState({
    certificateId: '',
    studentName: '',
    rollNumber: '',
    eventOrDomain: 'Full Stack Web Development Track',
    roleOrRank: 'Certificate of Excellence',
    certificateType: 'achievement',
    track: 'Web Engineering',
    issueDate: new Date().toISOString().split('T')[0]
  });

  // 4. Members State
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [isSubmittingMember, setIsSubmittingMember] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadedPhotoFileId, setUploadedPhotoFileId] = useState('');
  const [deletingPhoto, setDeletingPhoto] = useState(false);
  const [mergingMemberId, setMergingMemberId] = useState('');
  const [editingMemberId, setEditingMemberId] = useState(null);

  // 5. Site Settings (Top Ticker & Home Project/Partner Showcase Ribbons)
  const [siteConfig, setSiteConfig] = useState({
    tickerEnabled: true,
    tickerItems: [],
    showcaseEnabled: true,
    showcaseLabel: 'ECOSYSTEM & PROJECTS',
    showcaseProjects: [],
    partnerShowcaseEnabled: true,
    partnerShowcaseLabel: 'PARTNERS & SUPPORTERS',
    partnerProjects: []
  });
  const [siteConfigLoading, setSiteConfigLoading] = useState(false);
  const [savingSiteConfig, setSavingSiteConfig] = useState(false);
  const [uploadingShowcaseKey, setUploadingShowcaseKey] = useState('');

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
    profileLink: '',
    email: '',
    order: 10
  });

  useEffect(() => {
    setPageSEO({
      title: 'Operations & Administration Portal',
      description: 'CodeLABS internal management and editorial dashboard.',
      path: '/admin'
    });

    const savedPass = sessionStorage.getItem(ADMIN_PASS_STORAGE_KEY);
    if (savedPass) {
      getAdminMe(savedPass)
        .then((res) => {
          const user = res?.user || {
            userId: 'admin',
            username: 'admin',
            displayName: 'Superuser',
            isSuperuser: true,
            permissions: ['news', 'events', 'certificates', 'members', 'operations', 'staff']
          };
          setCurrentUser(user);
          setIsAuthenticated(true);
          loadAllData(savedPass, user);
        })
        .catch(() => {
          sessionStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
          sessionStorage.removeItem(ADMIN_STORAGE_KEY);
          localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
          localStorage.removeItem(ADMIN_STORAGE_KEY);
          setCurrentUser(null);
          setIsAuthenticated(false);
        });
    } else {
      // Clear any legacy tokens persisted in localStorage
      localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
      localStorage.removeItem(ADMIN_STORAGE_KEY);
    }
  }, []);

  const getStoredKey = () => {
    return sessionStorage.getItem(ADMIN_PASS_STORAGE_KEY) || passcode || '';
  };

  const hasPerm = (perm) => {
    if (!currentUser) return false;
    if (currentUser.isSuperuser) return true;
    return Array.isArray(currentUser.permissions) && currentUser.permissions.includes(perm);
  };

  const fetchStaffUsersList = (key) => {
    const adminKey = key || getStoredKey();
    setStaffLoading(true);
    getAdminUsers(adminKey)
      .then((res) => {
        if (res && Array.isArray(res.users)) {
          setStaffUsers(res.users);
        }
      })
      .catch((err) => console.error('Failed to load staff users:', err))
      .finally(() => setStaffLoading(false));
  };

  const fetchSiteConfigData = () => {
    setSiteConfigLoading(true);
    getSiteConfig(true)
      .then((res) => {
        if (res && res.success && res.data) {
          setSiteConfig({
            tickerEnabled: res.data.tickerEnabled !== false,
            tickerItems: Array.isArray(res.data.tickerItems) ? res.data.tickerItems : [],
            showcaseEnabled: res.data.showcaseEnabled !== false,
            showcaseLabel: typeof res.data.showcaseLabel === 'string' ? res.data.showcaseLabel : 'ECOSYSTEM & PROJECTS',
            showcaseProjects: Array.isArray(res.data.showcaseProjects) ? res.data.showcaseProjects : [],
            partnerShowcaseEnabled: res.data.partnerShowcaseEnabled !== false,
            partnerShowcaseLabel:
              typeof res.data.partnerShowcaseLabel === 'string'
                ? res.data.partnerShowcaseLabel
                : 'PARTNERS & SUPPORTERS',
            partnerProjects: Array.isArray(res.data.partnerProjects) ? res.data.partnerProjects : []
          });
        }
      })
      .catch((err) => console.error('Failed to load site config:', err))
      .finally(() => setSiteConfigLoading(false));
  };

  const handleSiteLogoUpload = (listKey, idx, file) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setMessage({ text: 'Logo file must be under 4 MB.', type: 'error' });
      return;
    }
    const uploadKey = `${listKey}:${idx}`;
    setUploadingShowcaseKey(uploadKey);
    setMessage({ text: '', type: '' });
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const uploaded = await uploadShowcaseLogo(
          { fileData: reader.result, fileName: file.name },
          getStoredKey()
        );
        if (!uploaded?.success || !uploaded?.url) {
          throw new Error(uploaded?.message || 'ImageKit upload failed.');
        }
        setSiteConfig((prev) => ({
          ...prev,
          [listKey]: prev[listKey].map((item, i) =>
            i === idx ? { ...item, logoUrl: uploaded.url } : item
          )
        }));
        setMessage({ text: `Logo "${file.name}" uploaded to ImageKit (/CodeLABS/Showcase).`, type: 'success' });
      } catch (err) {
        setMessage({
          text: err.response?.data?.message || err.message || 'Failed to upload logo to ImageKit.',
          type: 'error'
        });
      } finally {
        setUploadingShowcaseKey('');
      }
    };
    reader.onerror = () => {
      setUploadingShowcaseKey('');
      setMessage({ text: 'Failed to read selected logo file.', type: 'error' });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSiteConfig = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSavingSiteConfig(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await updateSiteConfig(siteConfig, getStoredKey());
      if (res && res.success && res.data) {
        setSiteConfig(res.data);
      }
      setMessage({ text: 'Top ticker & showcase ribbon settings saved.', type: 'success' });
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || err.message || 'Failed to save site settings.',
        type: 'error'
      });
    } finally {
      setSavingSiteConfig(false);
    }
  };

  const loadAllData = (key, userObj) => {
    const adminKey = key || getStoredKey();
    const u = userObj || currentUser;
    const canAll = Boolean(u?.isSuperuser);
    const perms = Array.isArray(u?.permissions) ? u.permissions : [];
    if (canAll || perms.includes('news')) fetchArticlesList();
    if (canAll || perms.includes('events')) fetchEventsList();
    if (canAll || perms.includes('certificates')) fetchCertificatesList(adminKey);
    if (canAll || perms.includes('members')) fetchMembersList(adminKey);
    if (canAll) fetchStaffUsersList(adminKey);
    if (canAll || perms.includes('operations')) fetchSiteConfigData();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsVerifying(true);

    const cleanUsername = loginUsername.trim().toLowerCase();
    const cleanPasscode = passcode;

    try {
      const res = await loginAdmin({ username: cleanUsername, password: cleanPasscode });
      const token = res?.token;
      if (!token) throw new Error('Missing session token.');
      const user = res?.user;
      sessionStorage.setItem(ADMIN_STORAGE_KEY, 'granted');
      sessionStorage.setItem(ADMIN_PASS_STORAGE_KEY, token);
      localStorage.removeItem(ADMIN_STORAGE_KEY);
      localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
      setCurrentUser(user);
      setIsAuthenticated(true);
      setActiveTab('home');
      loadAllData(token, user);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Invalid username or password. Access denied.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    sessionStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
    setIsAuthenticated(false);
    setCurrentUser(null);
    setPasscode('');
    setShowChangePwd(false);
    setActiveTab('home');
  };

  const toggleStaffPermission = (permKey) => {
    setStaffForm((prev) => {
      const exists = prev.permissions.includes(permKey);
      const next = exists
        ? prev.permissions.filter((p) => p !== permKey)
        : [...prev.permissions, permKey];
      return {
        ...prev,
        permissions: next,
        roleLabel: next.length === PERMISSION_OPTIONS.length ? 'Admin' : 'Operator'
      };
    });
  };

  const resetStaffForm = () => {
    setEditingStaffId(null);
    setPendingStaffConfirm(false);
    setStaffForm({
      username: '',
      displayName: '',
      password: '',
      roleLabel: 'Operator',
      permissions: ['certificates']
    });
  };

  const executeStaffSave = async () => {
    setMessage({ text: '', type: '' });
    if (isSubmittingStaff) return;
    setIsSubmittingStaff(true);
    setPendingStaffConfirm(false);
    const adminKey = getStoredKey();

    try {
      if (editingStaffId) {
        const payload = {
          displayName: staffForm.displayName,
          roleLabel: staffForm.roleLabel,
          permissions: staffForm.permissions
        };
        if (staffForm.password.trim()) {
          payload.password = staffForm.password.trim();
        }
        const res = await updateAdminUser(editingStaffId, payload, adminKey);
        setMessage({ text: res?.message || 'Account updated.', type: 'success' });
      } else {
        const res = await createAdminUser(staffForm, adminKey);
        setMessage({ text: res?.message || 'Account created.', type: 'success' });
      }
      resetStaffForm();
      fetchStaffUsersList(adminKey);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || err.message || 'Failed to save account.', type: 'error' });
    } finally {
      setIsSubmittingStaff(false);
    }
  };

  const handleStaffSubmit = (e) => {
    e.preventDefault();
    if (editingStaffId) {
      setPendingStaffConfirm(true);
      return;
    }
    executeStaffSave();
  };

  const handleToggleStaffActive = async (u) => {
    const adminKey = getStoredKey();
    try {
      const res = await updateAdminUser(u._id, { active: !u.active }, adminKey);
      setMessage({ text: res?.message || 'Updated account status.', type: 'success' });
      fetchStaffUsersList(adminKey);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to update status.', type: 'error' });
    }
  };

  const handleDeleteStaff = async (u) => {
    const adminKey = getStoredKey();
    try {
      const res = await deleteAdminUser(u._id, adminKey);
      setMessage({ text: res?.message || 'Account deleted.', type: 'success' });
      fetchStaffUsersList(adminKey);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to delete account.', type: 'error' });
    }
  };

  const handleChangeOwnPassword = async (e) => {
    e.preventDefault();
    if (isChangingPwd) return;
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setMessage({ text: 'New password and confirm password do not match.', type: 'error' });
      return;
    }
    setIsChangingPwd(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await changeAdminPassword(
        {
          currentPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
          displayName: pwdForm.displayName
        },
        getStoredKey()
      );
      if (res?.token) {
        sessionStorage.setItem(ADMIN_PASS_STORAGE_KEY, res.token);
      }
      if (res?.user) setCurrentUser(res.user);
      setMessage({ text: res?.message || 'Account settings updated successfully.', type: 'success' });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '', displayName: '' });
      setShowChangePwd(false);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to update account settings.', type: 'error' });
    } finally {
      setIsChangingPwd(false);
    }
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

    const cleanCategory = (articleForm.category || 'ANNOUNCEMENT').trim().toUpperCase() || 'ANNOUNCEMENT';
    const adminKey = getStoredKey();
    const payload = {
      ...articleForm,
      category: cleanCategory,
      image: articleForm.image || '',
      coverImage: articleForm.image || '',
      tags: [cleanCategory, 'CodeLABS', 'JMIT']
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
    setUploadedBannerFileId('');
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
    setUploadedBannerFileId('');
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

    setUploadingBanner(true);
    setMessage({ text: '', type: '' });

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        try {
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

          const adminKey = getStoredKey();
          if (uploadedBannerFileId) {
            await deleteArticleImage(uploadedBannerFileId, adminKey).catch(() => {});
          }
          const uploaded = await uploadArticleImage(
            { fileData: optimized, fileName: file.name, folder: '/CodeLABS/Newsroom' },
            adminKey
          );
          if (!uploaded?.success || !uploaded?.url) {
            throw new Error(uploaded?.message || 'ImageKit upload failed.');
          }
          setUploadedBannerFileId(uploaded.fileId || '');
          setArticleForm(prev => ({ ...prev, image: uploaded.url }));
          setMessage({ text: `Banner "${file.name}" uploaded to ImageKit (/CodeLABS/Newsroom).`, type: 'success' });
        } catch (err) {
          setMessage({
            text: err.response?.data?.message || err.message || 'Failed to upload banner image to ImageKit.',
            type: 'error'
          });
        } finally {
          setUploadingBanner(false);
        }
      };
      img.onerror = () => {
        setUploadingBanner(false);
        setMessage({ text: 'Unable to read image file.', type: 'error' });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveBannerImage = async () => {
    if (deletingBanner) return;
    if (uploadedBannerFileId) {
      setDeletingBanner(true);
      try {
        await deleteArticleImage(uploadedBannerFileId, getStoredKey());
        setUploadedBannerFileId('');
        setArticleForm(p => ({ ...p, image: '' }));
        setMessage({ text: 'Uploaded banner deleted from ImageKit storage.', type: 'success' });
      } catch (err) {
        setMessage({
          text: err.response?.data?.message || err.message || 'Failed to delete banner from ImageKit.',
          type: 'error'
        });
      } finally {
        setDeletingBanner(false);
      }
      return;
    }
    setArticleForm(p => ({ ...p, image: '' }));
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
    const resolvedCategory = (evt.category || 'WORKSHOP').trim();
    setEditingEventId(evt._id);
    setIsCustomEventCategory(!PRESET_EVENT_CATEGORIES.includes(resolvedCategory));
    setEventForm({
      title: evt.title || '',
      category: resolvedCategory,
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
    setIsCustomEventCategory(false);
    setEventForm({
      title: '',
      category: 'WORKSHOP',
      date: '',
      time: '',
      venue: '',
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
        setCertSubTab('records');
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
    setCertSubTab('issue');
    setCertForm({
      certificateId: cert.certificateId || '',
      studentName: cert.studentName || '',
      rollNumber: cert.rollNumber || '',
      eventOrDomain: cert.eventOrDomain || '',
      roleOrRank: cert.roleOrRank || 'Certificate of Excellence',
      certificateType: cert.certificateType || 'achievement',
      track: cert.track || '',
      issueDate: cert.issueDate ? new Date(cert.issueDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    });
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleDeleteCert = (cert) => {
    setPendingRevoke({
      type: 'single',
      id: cert._id,
      label: `${cert.studentName} (${cert.certificateId})`
    });
  };

  const confirmPendingRevoke = async () => {
    if (!pendingRevoke) return;
    const target = pendingRevoke;
    setPendingRevoke(null);
    const adminKey = getStoredKey();

    if (target.type === 'single') {
      setCertificates(prev => prev.filter(c => c._id !== target.id));
      try {
        await deleteCertificate(target.id, adminKey);
        setMessage({ text: 'Certificate revoked and deleted.', type: 'success' });
        fetchCertificatesList(adminKey);
      } catch (err) {
        setMessage({ text: err.response?.data?.message || 'Failed to delete certificate.', type: 'error' });
        fetchCertificatesList(adminKey);
      }
      return;
    }

    if (target.type === 'bulk') {
      const ids = Array.from(selectedCertIds);
      if (ids.length === 0) return;
      setIsBulkModifying(true);
      setMessage({ text: '', type: '' });
      try {
        const res = await bulkDeleteCertificates(ids, adminKey);
        setSelectedCertIds(new Set());
        setMessage({ text: res.message || `Revoked ${ids.length} certificate(s).`, type: 'success' });
        fetchCertificatesList(adminKey);
      } catch (err) {
        setMessage({ text: err.response?.data?.message || err.message || 'Bulk delete failed.', type: 'error' });
      } finally {
        setIsBulkModifying(false);
      }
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
      certificateType: 'achievement',
      track: 'Web Engineering',
      issueDate: new Date().toISOString().split('T')[0]
    });
  };

  const handleCertFileSelect = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setMessage({ text: '', type: '' });
    try {
      const parsed = await parseCertificateFile(file);
      if (!parsed.rows.length) {
        setMessage({ text: 'No valid certificate rows found in the uploaded file.', type: 'error' });
        return;
      }
      setCertBulkData({
        fileName: file.name,
        ...parsed
      });
    } catch (err) {
      setMessage({ text: err.message || 'Failed to parse spreadsheet.', type: 'error' });
    } finally {
      e.target.value = '';
    }
  };

  const handleBulkCertIssue = async () => {
    if (!certBulkData || !certBulkData.rows.length || isBulkIssuing) return;
    setIsBulkIssuing(true);
    setMessage({ text: '', type: '' });
    const adminKey = getStoredKey();
    try {
      const res = await bulkCreateCertificates(
        {
          certificates: certBulkData.rows,
          defaults: {
            eventOrDomain: certForm.eventOrDomain,
            roleOrRank: certForm.roleOrRank,
            certificateType: certForm.certificateType,
            track: certForm.track,
            issueDate: certForm.issueDate
          }
        },
        adminKey
      );
      setMessage({
        text: res.message || `Issued ${res.createdCount} certificate(s) successfully.`,
        type: 'success'
      });
      setCertBulkData(null);
      fetchCertificatesList(adminKey);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || err.message || 'Bulk certificate generation failed.',
        type: 'error'
      });
    } finally {
      setIsBulkIssuing(false);
    }
  };

  const downloadSampleCertCsv = () => {
    const today = new Date().toISOString().slice(0, 10);
    const csv = [
      'Name,Roll Number,Event,Role,Track,Issue Date,Certificate Type',
      `Aarav Sharma,1221045,CodeWars 2026,Rank 1,Web Engineering,${today},achievement`,
      `Diya Verma,1221088,CodeWars 2026,Participant,AI & ML,${today},participation`
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codelabs-certificates-template.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const availableCertTracks = Array.from(
    new Set(certificates.map((c) => String(c.track || '').trim()).filter(Boolean))
  ).sort();

  const filteredCertificates = certificates.filter((c) => {
    const q = certSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.studentName?.toLowerCase().includes(q) ||
      c.certificateId?.toLowerCase().includes(q) ||
      c.rollNumber?.toLowerCase().includes(q) ||
      c.eventOrDomain?.toLowerCase().includes(q) ||
      c.track?.toLowerCase().includes(q);
    if (!matchesSearch) return false;

    const cType = String(c.certificateType || 'participation').toLowerCase() === 'participation'
      ? 'participation'
      : 'achievement';
    if (certTypeFilter !== 'all' && cType !== certTypeFilter) return false;
    if (certTrackFilter !== 'all' && String(c.track || '').trim() !== certTrackFilter) return false;
    return true;
  });

  const allFilteredCertsSelected =
    filteredCertificates.length > 0 && filteredCertificates.every((c) => selectedCertIds.has(c._id));

  const toggleCertSelect = (id) => {
    setSelectedCertIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllCerts = () => {
    if (allFilteredCertsSelected) {
      setSelectedCertIds((prev) => {
        const next = new Set(prev);
        filteredCertificates.forEach((c) => next.delete(c._id));
        return next;
      });
    } else {
      setSelectedCertIds((prev) => {
        const next = new Set(prev);
        filteredCertificates.forEach((c) => next.add(c._id));
        return next;
      });
    }
  };

  const selectedCerts = useMemo(
    () => certificates.filter((c) => selectedCertIds.has(c._id)),
    [certificates, selectedCertIds]
  );

  const selectedCertShared = useMemo(() => {
    if (selectedCerts.length === 0) {
      return {
        date: '',
        track: '',
        event: '',
        role: '',
        type: null,
        mixedDate: false,
        mixedTrack: false,
        mixedEvent: false,
        mixedRole: false,
        mixedType: false
      };
    }

    const pickShared = (getter) => {
      const vals = selectedCerts.map((c) => getter(c) || '');
      const unique = new Set(vals);
      return unique.size === 1 ? { value: vals[0], mixed: false } : { value: '', mixed: true };
    };

    const dateRes = pickShared((c) => (c.issueDate ? new Date(c.issueDate).toISOString().slice(0, 10) : ''));
    const trackRes = pickShared((c) => (c.track || '').trim());
    const eventRes = pickShared((c) => (c.eventOrDomain || '').trim());
    const roleRes = pickShared((c) => (c.roleOrRank || '').trim());
    const typeRes = pickShared((c) => (c.certificateType === 'participation' ? 'participation' : 'achievement'));

    return {
      date: dateRes.value,
      track: trackRes.value,
      event: eventRes.value,
      role: roleRes.value,
      type: typeRes.mixed ? 'mixed' : typeRes.value,
      mixedDate: dateRes.mixed,
      mixedTrack: trackRes.mixed,
      mixedEvent: eventRes.mixed,
      mixedRole: roleRes.mixed,
      mixedType: typeRes.mixed
    };
  }, [selectedCerts]);

  useEffect(() => {
    setBulkEditType(selectedCertShared.mixedType ? '' : (selectedCertShared.type || ''));
    setBulkEditDate(selectedCertShared.date);
    setBulkEditTrack(selectedCertShared.track);
    setBulkEditEvent(selectedCertShared.event);
    setBulkEditRole(selectedCertShared.role);
    if (selectedCertIds.size === 0) {
      setBulkFeedback({ text: '', type: '' });
    }
  }, [selectedCertIds, selectedCertShared]);

  const handleBulkCertApply = async () => {
    const ids = Array.from(selectedCertIds);
    if (ids.length === 0 || isBulkModifying) return;

    const updates = {};
    if (bulkEditType && bulkEditType !== selectedCertShared.type) {
      updates.certificateType = bulkEditType;
    }
    if (bulkEditDate && bulkEditDate !== selectedCertShared.date) {
      updates.issueDate = bulkEditDate;
    }
    const trimmedTrack = bulkEditTrack.trim();
    if (trimmedTrack && trimmedTrack !== selectedCertShared.track) {
      updates.track = trimmedTrack;
    }
    const trimmedEvent = bulkEditEvent.trim();
    if (trimmedEvent && trimmedEvent !== selectedCertShared.event) {
      updates.eventOrDomain = trimmedEvent;
    }
    const trimmedRole = bulkEditRole.trim();
    if (trimmedRole && trimmedRole !== selectedCertShared.role) {
      updates.roleOrRank = trimmedRole;
    }

    if (Object.keys(updates).length === 0) {
      const warnMsg = 'No changes detected. Modify any field above to update.';
      setBulkFeedback({ text: warnMsg, type: 'error' });
      setMessage({ text: warnMsg, type: 'error' });
      return;
    }

    setIsBulkModifying(true);
    setBulkFeedback({ text: '', type: '' });
    setMessage({ text: '', type: '' });
    const adminKey = getStoredKey();
    try {
      const res = await bulkUpdateCertificates({ ids, updates }, adminKey);
      const msg = res.message || `Updated ${ids.length} certificate(s).`;
      setBulkFeedback({ text: msg, type: 'success' });
      setMessage({ text: msg, type: 'success' });
      fetchCertificatesList(adminKey);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Bulk update failed.';
      setBulkFeedback({ text: errMsg, type: 'error' });
      setMessage({ text: errMsg, type: 'error' });
    } finally {
      setIsBulkModifying(false);
    }
  };

  const handleBulkCertDelete = () => {
    const ids = Array.from(selectedCertIds);
    if (ids.length === 0 || isBulkModifying) return;
    setPendingRevoke({
      type: 'bulk',
      label: `${ids.length} selected certificate(s)`
    });
  };

  const handleSendSingleCertEmail = async (cert) => {
    if (!cert?._id || sendingCertEmailId || isBulkSendingEmails) return;
    setSendingCertEmailId(cert._id);
    setMessage({ text: '', type: '' });
    try {
      const res = await sendCertificateEmail(cert._id, getStoredKey());
      setMessage({ text: res?.message || `Email sent for ${cert.studentName}.`, type: 'success' });
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || err.message || 'Failed to send certificate email.',
        type: 'error'
      });
    } finally {
      setSendingCertEmailId('');
    }
  };

  const handleBulkSendCertEmails = async () => {
    const ids = Array.from(selectedCertIds);
    if (ids.length === 0 || isBulkSendingEmails || isBulkModifying) return;
    setIsBulkSendingEmails(true);
    setBulkFeedback({ text: '', type: '' });
    setMessage({ text: '', type: '' });
    try {
      const res = await bulkSendCertificateEmails(ids, getStoredKey());
      const msg = res?.message || `Sent emails for ${ids.length} certificate(s).`;
      setBulkFeedback({ text: msg, type: 'success' });
      setMessage({ text: msg, type: 'success' });
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Bulk email failed.';
      setBulkFeedback({ text: errMsg, type: 'error' });
      setMessage({ text: errMsg, type: 'error' });
    } finally {
      setIsBulkSendingEmails(false);
    }
  };

  const handleExportCertsCsv = () => {
    const source = selectedCertIds.size > 0
      ? certificates.filter((c) => selectedCertIds.has(c._id))
      : filteredCertificates;
    if (!source.length) return;
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['Certificate ID', 'Name', 'Roll Number', 'Event', 'Role', 'Track', 'Issue Date', 'Certificate Type'].join(',');
    const rows = source.map((c) => [
      esc(c.certificateId),
      esc(c.studentName),
      esc(c.rollNumber),
      esc(c.eventOrDomain),
      esc(c.roleOrRank),
      esc(c.track),
      esc(c.issueDate ? new Date(c.issueDate).toISOString().slice(0, 10) : ''),
      esc(c.certificateType || 'participation')
    ].join(','));
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codelabs-certificates-export-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleBatchDownload = async (mode = 'zip') => {
    const source = selectedCertIds.size > 0
      ? certificates.filter((c) => selectedCertIds.has(c._id))
      : filteredCertificates;
    if (!source.length || batchDownloadProgress) return;

    setShowBatchDownloadChoice(false);
    setBatchDownloadProgress({ current: 0, total: source.length, mode });
    setMessage({ text: '', type: '' });
    if (selectedCertIds.size > 0) {
      setBulkFeedback({ text: '', type: '' });
    }

    try {
      if (mode === 'merged') {
        const mergedPdf = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4'
        });
        const pageWidth = mergedPdf.internal.pageSize.getWidth();
        const pageHeight = mergedPdf.internal.pageSize.getHeight();

        for (let i = 0; i < source.length; i++) {
          if (i > 0) mergedPdf.addPage('a4', 'landscape');
          const imgData = await renderCertificateDataUrl(source[i]);
          mergedPdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
          setBatchDownloadProgress({ current: i + 1, total: source.length, mode });
          await new Promise((resolve) => setTimeout(resolve, 0));
        }

        mergedPdf.save(`codelabs-certificates-merged-${new Date().toISOString().slice(0, 10)}.pdf`);
        const doneMsg = `Downloaded single PDF containing ${source.length} certificate(s).`;
        setMessage({ text: doneMsg, type: 'success' });
        if (selectedCertIds.size > 0) setBulkFeedback({ text: doneMsg, type: 'success' });
        return;
      }

      const zip = new JSZip();
      const usedNames = new Set();

      for (let i = 0; i < source.length; i++) {
        const cert = source[i];
        const imgData = await renderCertificateDataUrl(cert);
        const pdf = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4'
        });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');

        const safeName = String(cert.studentName || 'Student')
          .trim()
          .replace(/[^a-zA-Z0-9_-]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'Student';
        const safeId = String(cert.certificateId || `Cert_${i + 1}`)
          .trim()
          .replace(/[^a-zA-Z0-9_-]+/g, '_');

        let fileName = `${safeName}_${safeId}.pdf`;
        let suffix = 2;
        while (usedNames.has(fileName)) {
          fileName = `${safeName}_${safeId}_${suffix++}.pdf`;
        }
        usedNames.add(fileName);

        zip.file(fileName, pdf.output('arraybuffer'));
        setBatchDownloadProgress({ current: i + 1, total: source.length, mode });
        await new Promise((resolve) => setTimeout(resolve, 0));
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `codelabs-certificates-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      const doneMsg = `Downloaded ZIP containing ${source.length} certificate PDF(s).`;
      setMessage({ text: doneMsg, type: 'success' });
      if (selectedCertIds.size > 0) {
        setBulkFeedback({ text: doneMsg, type: 'success' });
      }
    } catch (err) {
      const errMsg = err.message || 'Failed to generate certificate download.';
      setMessage({ text: errMsg, type: 'error' });
      if (selectedCertIds.size > 0) {
        setBulkFeedback({ text: errMsg, type: 'error' });
      }
    } finally {
      setBatchDownloadProgress(null);
    }
  };

  /* ==========================================================================
     4. MEMBERS & ROSTER HANDLERS
     ========================================================================== */
  const fetchMembersList = (key) => {
    setMembersLoading(true);
    getMembersAdmin(key || getStoredKey())
      .then(res => {
        if (res && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data.members || []);
          setMembers(list);
        }
      })
      .catch(err => console.error('Failed to load members in admin:', err))
      .finally(() => setMembersLoading(false));
  };

  const needsImageApiMerge = (mem) =>
    Boolean(
      mem?.avatar &&
      String(mem.avatar).trim() &&
      !/ik\.imagekit\.io/i.test(mem.avatar) &&
      !/avatar-placeholder\.png/i.test(mem.avatar)
    );

  const handleMergeSingleMemberAvatar = async (mem) => {
    if (!mem?._id || mergingMemberId) return;
    setMergingMemberId(mem._id);
    setMessage({ text: '', type: '' });
    const adminKey = getStoredKey();
    try {
      const res = await mergeMemberAvatar(mem._id, adminKey);
      if (res?.data) {
        setMembers((prev) => prev.map((m) => (m._id === mem._id ? res.data : m)));
      } else {
        fetchMembersList();
      }
      setMessage({ text: res?.message || `Merged ${mem.name}'s photo to ImageAPI.`, type: 'success' });
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || err.message || 'Failed to merge photo to ImageAPI.',
        type: 'error'
      });
    } finally {
      setMergingMemberId('');
    }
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
      profileLink: mem.profileLink || '',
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
    setUploadedPhotoFileId('');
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
      profileLink: '',
      email: '',
      order: 10
    });
  };

  const handleMemberPhotoUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Please select a valid image file (PNG, JPG, WebP).', type: 'error' });
      return;
    }

    setUploadingPhoto(true);
    setMessage({ text: '', type: '' });

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1000;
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
          const dataUri = canvas.toDataURL('image/jpeg', 0.9);

          const adminKey = getStoredKey();
          if (uploadedPhotoFileId) {
            await deleteMemberPhoto(uploadedPhotoFileId, adminKey).catch(() => {});
          }
          const uploaded = await uploadMemberPhoto(
            { fileData: dataUri, fileName: file.name, folder: '/CodeLABS/Members' },
            adminKey
          );
          if (!uploaded?.success || !uploaded?.url) {
            throw new Error(uploaded?.message || 'ImageKit upload failed.');
          }
          setUploadedPhotoFileId(uploaded.fileId || '');
          setMemberForm(prev => ({ ...prev, avatar: uploaded.url }));
          setMessage({ text: `Photo "${file.name}" uploaded to ImageKit (/CodeLABS/Members).`, type: 'success' });
        } catch (err) {
          setMessage({
            text: err.response?.data?.message || err.message || 'Failed to upload photo to ImageKit.',
            type: 'error'
          });
        } finally {
          setUploadingPhoto(false);
        }
      };
      img.onerror = () => {
        setUploadingPhoto(false);
        setMessage({ text: 'Unable to read image file.', type: 'error' });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetMemberPhoto = async () => {
    if (deletingPhoto) return;
    const adminKey = getStoredKey();
    if (uploadedPhotoFileId) {
      setDeletingPhoto(true);
      try {
        await deleteMemberPhoto(uploadedPhotoFileId, adminKey);
        setUploadedPhotoFileId('');
        setMemberForm(p => ({ ...p, avatar: '/assets/avatar-placeholder.png' }));
        setMessage({ text: 'Uploaded photo deleted from ImageKit storage.', type: 'success' });
      } catch (err) {
        setMessage({
          text: err.response?.data?.message || err.message || 'Failed to delete uploaded photo from ImageKit.',
          type: 'error'
        });
      } finally {
        setDeletingPhoto(false);
      }
      return;
    }
    setMemberForm(p => ({ ...p, avatar: '/assets/avatar-placeholder.png' }));
  };

  // 1. Password Gated Login Screen
  if (!isAuthenticated) {
    return (
      <main className="admin-studio-shell" style={{ display: 'flex', alignItems: 'center', minHeight: '78vh' }}>
        <div className="container" style={{ maxWidth: '420px', width: '100%' }}>
          <div className="admin-card-compact" style={{ padding: '2rem 1.75rem' }}>
            <div className="admin-dash-kicker" style={{ marginBottom: '0.45rem' }}>
              CodeLABS &bull; Operations
            </div>
            <h1 style={{ fontSize: '1.55rem', fontWeight: 700, letterSpacing: '-0.025em', color: '#fafafa', margin: '0 0 0.4rem' }}>
              Admin Portal
            </h1>
            <p style={{ color: '#a1a1aa', fontSize: '0.84rem', marginBottom: '1.4rem', lineHeight: 1.5 }}>
              Sign in to access the operations portal.
            </p>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="admin-form-group">
                <label htmlFor="admin-username-input" className="admin-label">Username</label>
                <input
                  id="admin-username-input"
                  type="text"
                  placeholder="Enter username"
                  value={loginUsername}
                  onChange={e => setLoginUsername(e.target.value)}
                  required
                  autoFocus
                  className="admin-input"
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="admin-secret-input" className="admin-label">Password</label>
                <input
                  id="admin-secret-input"
                  type="password"
                  placeholder="Enter password"
                  value={passcode}
                  onChange={e => setPasscode(e.target.value)}
                  required
                  className="admin-input"
                />
              </div>

              {authError && (
                <div style={{ color: '#fda4af', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '6px', padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}>
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="admin-btn-primary"
                style={{ width: '100%', padding: '0.62rem 1rem' }}
                disabled={isVerifying}
              >
                {isVerifying ? 'Verifying...' : 'Sign In'}
              </button>
            </form>

            <div style={{ marginTop: '1.35rem', borderTop: '1px solid #27272a', paddingTop: '0.9rem', textAlign: 'center' }}>
              <Link to="/" style={{ color: '#a1a1aa', fontSize: '0.8rem', textDecoration: 'none' }}>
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
    <main className="admin-studio-shell">
      <div className="container" style={{ maxWidth: '1240px' }}>
        {/* Studio Top Bar */}
        <div className="admin-header-compact">
          <div>
            <div className="admin-dash-kicker">
              CodeLABS &bull; Management Studio
            </div>
            <h1 className="admin-dash-title">
              Operations <span className="admin-dash-sub">Dashboard</span>
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {currentUser && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginRight: '0.2rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.84rem', color: '#e4e4e7', fontWeight: 500 }}>
                  Welcome, <strong style={{ color: '#fafafa' }}>{currentUser.displayName}</strong>
                </span>
                <span className="admin-badge" style={{ fontSize: '0.64rem', padding: '0.16rem 0.5rem' }}>
                  {currentUser.isSuperuser ? 'SUPERUSER' : (currentUser.roleLabel || 'OPERATOR').toUpperCase()}
                </span>
              </div>
            )}
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  setPwdForm({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: '',
                    displayName: currentUser.displayName || ''
                  });
                  setShowChangePwd((p) => !p);
                }}
                className="admin-btn-secondary"
                title="Account Settings"
                aria-label="Account Settings"
                style={{ padding: '0.44rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                </svg>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="admin-btn-secondary"
              title="Sign Out"
              aria-label="Sign Out"
              style={{ padding: '0.44rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </div>
        </div>

        {/* Enhanced Account Settings Panel */}
        {showChangePwd && currentUser && (
          <div className="admin-card-compact" style={{ marginBottom: '1.15rem', padding: '1.15rem 1.3rem', borderColor: '#3f3f46' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', paddingBottom: '0.85rem', marginBottom: '0.9rem', borderBottom: '1px solid #27272a' }}>
              <div>
                <h3 className="admin-section-heading" style={{ margin: '0 0 0.25rem' }}>
                  Account Settings
                </h3>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: '#a1a1aa' }}>
                  @{currentUser.username} &bull; {currentUser.isSuperuser ? 'Superuser' : (currentUser.roleLabel || 'Operator')}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                {currentUser.isSuperuser ? (
                  <span className="admin-badge" style={{ fontSize: '0.64rem' }}>FULL ACCESS</span>
                ) : (
                  PERMISSION_OPTIONS.filter((opt) => (currentUser.permissions || []).includes(opt.key)).map((opt) => (
                    <span key={opt.key} className="admin-badge" style={{ fontSize: '0.64rem' }}>{opt.label}</span>
                  ))
                )}
                <button type="button" onClick={() => setShowChangePwd(false)} className="admin-btn-secondary" style={{ padding: '0.24rem 0.6rem', fontSize: '0.72rem' }}>
                  Close
                </button>
              </div>
            </div>

            {currentUser.isSuperuser ? (
              <div style={{ fontSize: '0.8rem', color: '#a1a1aa', lineHeight: 1.5 }}>
                You are signed in as the root <strong style={{ color: '#fafafa' }}>Superuser</strong> account. You can create and manage admin/operator accounts in the <strong style={{ color: '#fafafa' }}>Accounts &amp; Roles</strong> tab. The superuser password is configured via <code style={{ color: '#e4e4e7' }}>ADMIN_SECRET_KEY</code> in server environment variables.
              </div>
            ) : (
              <form onSubmit={handleChangeOwnPassword} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">DISPLAY NAME</label>
                  <input
                    type="text"
                    value={pwdForm.displayName}
                    onChange={(e) => setPwdForm((p) => ({ ...p, displayName: e.target.value }))}
                    className="admin-input"
                    placeholder="Display Name"
                  />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">CURRENT PASSWORD *</label>
                  <input
                    type="password"
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                    required
                    className="admin-input"
                    placeholder="Current password"
                  />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">NEW PASSWORD * (MIN 8)</label>
                  <input
                    type="password"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                    required
                    minLength={8}
                    className="admin-input"
                    placeholder="New password"
                  />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">CONFIRM NEW PASSWORD *</label>
                  <input
                    type="password"
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                    required
                    minLength={8}
                    className="admin-input"
                    placeholder="Repeat new password"
                  />
                </div>
                <button type="submit" disabled={isChangingPwd} className="admin-btn-primary" style={{ padding: '0.52rem 0.95rem' }}>
                  {isChangingPwd ? 'Saving...' : 'Save Settings'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* KPI Summary Cards */}
        <div className="admin-stats-grid">
          {[
            ...(hasPerm('news') ? [{ key: 'news', label: 'Articles', value: articles.length, sub: 'News & dispatches' }] : []),
            ...(hasPerm('events') ? [{ key: 'events', label: 'Events', value: events.length, sub: 'Workshops & sprints' }] : []),
            ...(hasPerm('members') ? [{ key: 'members', label: 'Members', value: members.length, sub: 'Council & leads' }] : []),
            ...(hasPerm('certificates') ? [{ key: 'certificates', label: 'Certificates', value: certificates.length, sub: 'Issued credentials' }] : []),
            ...(currentUser?.isSuperuser ? [{ key: 'staff', label: 'Accounts', value: staffUsers.length, sub: 'Admins & operators' }] : [])
          ].map((stat) => (
            <button
              key={stat.key}
              type="button"
              onClick={() => { setActiveTab(stat.key); setMessage({ text: '', type: '' }); }}
              className={`admin-stat-card ${activeTab === stat.key ? 'is-active' : ''}`}
            >
              <span className="admin-stat-label">{stat.label}</span>
              <span className="admin-stat-value">{stat.value}</span>
              <span className="admin-stat-sub">{stat.sub}</span>
            </button>
          ))}
        </div>

        {/* Tab Selector Navigation */}
        <div className="admin-tabs-nav">
          <button
            type="button"
            onClick={() => { setActiveTab('home'); setMessage({ text: '', type: '' }); }}
            className={`admin-tab-btn ${activeTab === 'home' ? 'active' : ''}`}
          >
            Overview
          </button>

          {hasPerm('news') && (
            <button
              type="button"
              onClick={() => { setActiveTab('news'); setMessage({ text: '', type: '' }); }}
              className={`admin-tab-btn ${activeTab === 'news' ? 'active' : ''}`}
            >
              News <span className="admin-tab-count">{articles.length}</span>
            </button>
          )}

          {hasPerm('events') && (
            <button
              type="button"
              onClick={() => { setActiveTab('events'); setMessage({ text: '', type: '' }); }}
              className={`admin-tab-btn ${activeTab === 'events' ? 'active' : ''}`}
            >
              Events <span className="admin-tab-count">{events.length}</span>
            </button>
          )}

          {hasPerm('members') && (
            <button
              type="button"
              onClick={() => { setActiveTab('members'); setMessage({ text: '', type: '' }); }}
              className={`admin-tab-btn ${activeTab === 'members' ? 'active' : ''}`}
            >
              Members <span className="admin-tab-count">{members.length}</span>
            </button>
          )}

          {hasPerm('certificates') && (
            <button
              type="button"
              onClick={() => { setActiveTab('certificates'); setMessage({ text: '', type: '' }); }}
              className={`admin-tab-btn ${activeTab === 'certificates' ? 'active' : ''}`}
            >
              Certificates <span className="admin-tab-count">{certificates.length}</span>
            </button>
          )}

          {hasPerm('operations') && (
            <button
              type="button"
              onClick={() => { setActiveTab('site'); setMessage({ text: '', type: '' }); }}
              className={`admin-tab-btn ${activeTab === 'site' ? 'active' : ''}`}
            >
              Ticker &amp; Ribbons <span className="admin-tab-count">{siteConfig.showcaseProjects.length + siteConfig.partnerProjects.length}</span>
            </button>
          )}

          {currentUser?.isSuperuser && (
            <button
              type="button"
              onClick={() => { setActiveTab('staff'); setMessage({ text: '', type: '' }); }}
              className={`admin-tab-btn ${activeTab === 'staff' ? 'active' : ''}`}
            >
              Accounts &amp; Roles <span className="admin-tab-count">{staffUsers.length}</span>
            </button>
          )}
        </div>

        {/* Global Feedback Alert */}
        {message.text && (
          <div style={{
            padding: '0.68rem 0.95rem',
            borderRadius: '8px',
            marginBottom: '1.25rem',
            background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
            border: message.type === 'success' ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(244, 63, 94, 0.35)',
            color: message.type === 'success' ? '#6ee7b7' : '#fda4af',
            fontSize: '0.84rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <span>{message.text}</span>
            <button type="button" onClick={() => setMessage({ text: '', type: '' })} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1rem', lineHeight: 1 }}>&times;</button>
          </div>
        )}

        {/* ====================================================================
            TAB 0: STUDIO OVERVIEW / HOME HUB
            ==================================================================== */}
        {activeTab === 'home' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.9rem', marginBottom: '1.25rem' }}>
              {[
                ...(hasPerm('news') ? [{ key: 'news', num: '01 / NEWSROOM', title: 'News & Articles', count: `${articles.length} Articles`, desc: 'Publish announcements, recruitment notices, and technical dispatches.', cta: 'Manage News' }] : []),
                ...(hasPerm('events') ? [{ key: 'events', num: '02 / EVENTS', title: 'Events & Sprints', count: `${events.length} Events`, desc: 'Schedule competitions, bootcamps, and technical workshops.', cta: 'Manage Events' }] : []),
                ...(hasPerm('members') ? [{ key: 'members', num: '03 / ROSTER', title: 'Member Roster', count: `${members.length} Members`, desc: 'Update advisors, council officers, photos, and profile links.', cta: 'Manage Roster' }] : []),
                ...(hasPerm('certificates') ? [{ key: 'certificates', num: '04 / CREDENTIALS', title: 'Certificates', count: `${certificates.length} Records`, desc: 'Issue verified credentials and manage public verification IDs.', cta: 'Manage Credentials' }] : []),
                ...(currentUser?.isSuperuser ? [{ key: 'staff', num: '05 / ACCESS', title: 'Accounts & Roles', count: `${staffUsers.length} Accounts`, desc: 'Create admin and operator accounts with granular module permissions.', cta: 'Manage Accounts' }] : [])
              ].map((mod) => (
                <div key={mod.key} className="admin-card-compact" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', fontWeight: 600, color: '#a1a1aa' }}>
                        {mod.num}
                      </span>
                      <span className="admin-badge">{mod.count}</span>
                    </div>
                    <h3 className="admin-section-heading" style={{ marginBottom: '0.35rem' }}>
                      {mod.title}
                    </h3>
                    <p style={{ color: '#a1a1aa', fontSize: '0.82rem', lineHeight: 1.5, margin: 0 }}>
                      {mod.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setActiveTab(mod.key); setMessage({ text: '', type: '' }); }}
                    className="admin-btn-primary"
                    style={{ width: '100%' }}
                  >
                    {mod.cta} &rarr;
                  </button>
                </div>
              ))}
            </div>

            {/* Compact System Footer Bar */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', background: '#111113', border: '1px solid #27272a', borderRadius: '8px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: '#a1a1aa' }}>
                MongoDB Atlas &bull; ImageKit Storage Ready
              </div>
              <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#34d399' }}>
                  &bull; Systems Online
                </span>
                <Link to="/verify" target="_blank" className="admin-btn-secondary" style={{ padding: '0.28rem 0.65rem', fontSize: '0.74rem' }}>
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

                <div className="admin-form-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-label">CATEGORY / TAG</label>
                    {(() => {
                      const presets = ['ANNOUNCEMENT', 'RECRUITMENT', 'ENGINEERING', 'EVENT'];
                      const isCustom = !presets.includes(articleForm.category);
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <select
                            value={isCustom ? '__CUSTOM__' : articleForm.category}
                            onChange={e => {
                              const val = e.target.value;
                              setArticleForm(p => ({
                                ...p,
                                category: val === '__CUSTOM__' ? (isCustom ? p.category : '') : val
                              }));
                            }}
                            className="admin-select"
                          >
                            <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
                            <option value="RECRUITMENT">RECRUITMENT</option>
                            <option value="ENGINEERING">ENGINEERING</option>
                            <option value="EVENT">EVENT</option>
                            <option value="__CUSTOM__">+ Custom Tag...</option>
                          </select>
                          {isCustom && (
                            <input
                              type="text"
                              value={articleForm.category}
                              onChange={e => setArticleForm(p => ({ ...p, category: e.target.value }))}
                              placeholder="Enter custom tag (e.g. WORKSHOP, RELEASE)..."
                              required
                              className="admin-input"
                              style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}
                            />
                          )}
                        </div>
                      );
                    })()}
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
                  <label className="admin-label">BANNER IMAGE (UPLOAD VIA IMAGEKIT OR PASTE URL)</label>
                  {articleForm.image ? (
                    <div style={{ position: 'relative', borderRadius: 'var(--radius-card-sm)', overflow: 'hidden', border: 'var(--border-subtle)', background: '#080f1c' }}>
                      <img src={articleForm.image} alt="Preview" style={{ width: '100%', maxHeight: '110px', objectFit: 'cover', display: 'block' }} onError={(e) => { e.target.src = '/assets/banner.png'; }} />
                      <button
                        type="button"
                        disabled={deletingBanner || uploadingBanner}
                        onClick={handleRemoveBannerImage}
                        className="btn-outline btn-sm"
                        style={{ position: 'absolute', top: '6px', right: '6px', color: 'var(--accent-red-bright)', background: 'rgba(7,13,23,0.9)', padding: '0.15rem 0.45rem', fontSize: '0.68rem' }}
                      >
                        {deletingBanner ? 'Deleting...' : uploadedBannerFileId ? 'Remove from ImageKit' : 'Remove'}
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="article-banner-input" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.65rem', background: 'rgba(255, 255, 255, 0.025)', border: '1px dashed rgba(255, 255, 255, 0.18)', borderRadius: 'var(--radius-card-sm)', cursor: uploadingBanner ? 'wait' : 'pointer', opacity: uploadingBanner ? 0.65 : 1, textAlign: 'center' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                          {uploadingBanner ? 'Uploading to ImageKit...' : 'Upload Banner to ImageKit (PNG, JPG, WebP)'}
                        </span>
                      </label>
                      <input type="file" id="article-banner-input" accept="image/*" disabled={uploadingBanner} style={{ display: 'none' }} onChange={handleBannerFileUpload} />
                    </div>
                  )}
                  <input
                    type="text"
                    value={articleForm.image}
                    onChange={e => {
                      setUploadedBannerFileId('');
                      setArticleForm(p => ({ ...p, image: e.target.value }));
                    }}
                    placeholder="https://ik.imagekit.io/... or /assets/..."
                    className="admin-input"
                    style={{ marginTop: '0.45rem' }}
                  />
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
                    disabled={isSubmittingArticle || uploadingBanner}
                    className="btn-white btn-sm" 
                    style={{ 
                      flex: 1, 
                      justifyContent: 'center', 
                      padding: '0.55rem',
                      opacity: (isSubmittingArticle || uploadingBanner) ? 0.7 : 1,
                      cursor: (isSubmittingArticle || uploadingBanner) ? 'not-allowed' : 'pointer'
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

                <div className="admin-form-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-label">CATEGORY</label>
                    <select 
                      value={isCustomEventCategory ? '__CUSTOM__' : eventForm.category} 
                      onChange={e => {
                        const val = e.target.value;
                        if (val === '__CUSTOM__') {
                          setIsCustomEventCategory(true);
                          setEventForm(p => ({
                            ...p,
                            category: PRESET_EVENT_CATEGORIES.includes(p.category) ? '' : p.category
                          }));
                        } else {
                          setIsCustomEventCategory(false);
                          setEventForm(p => ({ ...p, category: val }));
                        }
                      }}
                      className="admin-select"
                    >
                      {PRESET_EVENT_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      <option value="__CUSTOM__">CUSTOM...</option>
                    </select>
                    {isCustomEventCategory && (
                      <input
                        type="text"
                        value={eventForm.category}
                        onChange={e => setEventForm(p => ({ ...p, category: e.target.value }))}
                        placeholder="Enter custom category (e.g. SEMINAR, IDEATHON)"
                        required
                        className="admin-input"
                        style={{ marginTop: '0.45rem' }}
                      />
                    )}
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
                      <option value="ONGOING">ONGOING</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="POSTPONED">POSTPONED</option>
                    </select>
                    <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'block' }}>
                      Auto-updates in IST when a date is set (UPCOMING &rarr; ONGOING &rarr; COMPLETED).
                    </span>
                  </div>
                </div>

                <div className="admin-form-grid-2">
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

                <div className="admin-form-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-label">VENUE / LOCATION</label>
                    <input 
                      type="text" 
                      value={eventForm.venue} 
                      onChange={e => setEventForm(p => ({ ...p, venue: e.target.value }))} 
                      placeholder="e.g. CSE Dept., JMIT Radaur or TBA"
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

                <div className="admin-form-grid-2">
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
                <h2 className="admin-section-heading">
                  {editingMemberId ? 'Edit Member Profile' : 'Add Member to Roster'}
                </h2>
                {editingMemberId && (
                  <button type="button" onClick={resetMemberForm} className="admin-btn-secondary" style={{ padding: '0.28rem 0.6rem', fontSize: '0.72rem' }}>
                    + New
                  </button>
                )}
              </div>

              <form onSubmit={handleMemberSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="admin-form-grid-2">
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
                              fontSize: '0.72rem',
                              borderRadius: '5px',
                              border: active ? '1px solid #ffffff' : '1px solid #27272a',
                              background: active ? '#ffffff' : '#09090b',
                              color: active ? '#09090b' : '#a1a1aa',
                              fontWeight: active ? 600 : 500,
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

                <div className="admin-form-grid-2">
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
                  />
                </div>

                {/* Member Photo: Direct ImageKit Upload OR URL */}
                <div className="admin-form-group">
                  <label className="admin-label">MEMBER PHOTO (UPLOAD VIA IMAGEKIT OR PASTE URL)</label>
                  <div className="admin-photo-box">
                    <div className="admin-photo-preview">
                      <img
                        src={memberForm.avatar || '/assets/avatar-placeholder.png'}
                        alt={memberForm.name || 'Preview'}
                        onError={(e) => {
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(memberForm.name || 'CL')}&background=18181b&color=fafafa`;
                        }}
                      />
                    </div>
                    <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <label
                          htmlFor="member-photo-upload"
                          className="admin-btn-secondary"
                          style={{
                            padding: '0.38rem 0.72rem',
                            fontSize: '0.76rem',
                            cursor: uploadingPhoto ? 'wait' : 'pointer',
                            opacity: uploadingPhoto ? 0.65 : 1
                          }}
                        >
                          {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                        </label>
                        <input
                          id="member-photo-upload"
                          type="file"
                          accept="image/*"
                          disabled={uploadingPhoto}
                          onChange={handleMemberPhotoUpload}
                          style={{ display: 'none' }}
                        />
                        {memberForm.avatar && memberForm.avatar !== '/assets/avatar-placeholder.png' && (
                          <button
                            type="button"
                            disabled={deletingPhoto || uploadingPhoto}
                            onClick={handleResetMemberPhoto}
                            className="admin-btn-danger"
                            style={{ padding: '0.32rem 0.6rem', fontSize: '0.72rem' }}
                          >
                            {deletingPhoto
                              ? 'Deleting...'
                              : uploadedPhotoFileId
                                ? 'Reset & Delete'
                                : 'Reset'}
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={memberForm.avatar}
                        onChange={e => setMemberForm(p => ({ ...p, avatar: e.target.value }))}
                        placeholder="https://ik.imagekit.io/... or /assets/..."
                        className="admin-input"
                        style={{ fontSize: '0.8rem', padding: '0.44rem 0.68rem' }}
                      />
                    </div>
                  </div>
                </div>

                <div className="admin-form-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-label">PROFILE LINK</label>
                    <input
                      type="url"
                      value={memberForm.profileLink}
                      onChange={e => setMemberForm(p => ({ ...p, profileLink: e.target.value }))}
                      placeholder="https://portfolio.dev/..."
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
                    disabled={isSubmittingMember || uploadingPhoto}
                    className="admin-btn-primary"
                    style={{ flex: 1 }}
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
                      className="admin-btn-secondary"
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
                <h3 className="admin-section-heading">
                  Roster ({members.length})
                </h3>
                <button type="button" onClick={fetchMembersList} className="admin-btn-secondary" style={{ padding: '0.28rem 0.6rem', fontSize: '0.72rem' }}>
                  Refresh
                </button>
              </div>

              {membersLoading ? (
                <div style={{ color: '#71717a', fontSize: '0.82rem', textAlign: 'center', padding: '1.5rem 0' }}>Loading roster...</div>
              ) : members.length === 0 ? (
                <div style={{ color: '#71717a', fontSize: '0.82rem', textAlign: 'center', padding: '1.5rem 0' }}>No members registered yet.</div>
              ) : (
                <div className="admin-list-container">
                  {members.map(mem => {
                    const activeTiers = Array.isArray(mem.tiers) && mem.tiers.length > 0
                      ? mem.tiers
                      : (mem.tier ? [mem.tier] : ['exec']);
                    return (
                      <div key={mem._id} className="admin-item-card" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: '#18181b', border: '1px solid #27272a' }}>
                          <img
                            src={mem.avatar || '/assets/avatar-placeholder.png'}
                            alt={mem.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(mem.name)}&background=18181b&color=fafafa`; }}
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.3rem' }}>
                            <h4 style={{ color: '#fafafa', fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>{mem.name}</h4>
                            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                              {activeTiers.map((t, idx) => (
                                <span key={idx} className="admin-badge" style={{ fontSize: '0.58rem', padding: '0.1rem 0.38rem' }}>
                                  {t === 'head' ? 'DOMAIN HEAD' : t === 'exec' ? 'EXECUTIVE' : t === 'mentor' ? 'MENTOR' : t.toUpperCase()}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div style={{ fontSize: '0.76rem', color: '#a1a1aa', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {mem.role}
                          </div>
                          <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <button type="button" onClick={() => handleEditMember(mem)} className="admin-btn-secondary" style={{ padding: '0.22rem 0.55rem', fontSize: '0.72rem' }}>Edit</button>
                            {needsImageApiMerge(mem) && (
                              <button
                                type="button"
                                disabled={mergingMemberId === mem._id}
                                onClick={() => handleMergeSingleMemberAvatar(mem)}
                                className="admin-btn-primary"
                                style={{ padding: '0.22rem 0.55rem', fontSize: '0.72rem' }}
                              >
                                {mergingMemberId === mem._id ? 'Merging...' : 'Merge to ImageAPI'}
                              </button>
                            )}
                            <button type="button" onClick={() => handleDeleteMember(mem._id)} className="admin-btn-danger" style={{ padding: '0.22rem 0.55rem', fontSize: '0.72rem' }}>Remove</button>
                            {mem.profileLink && sanitizeUrl(mem.profileLink, { allowRelative: false }) && (
                              <a href={sanitizeUrl(mem.profileLink, { allowRelative: false })} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.7rem', color: '#a1a1aa', textDecoration: 'underline', marginLeft: 'auto' }}>
                                Profile Link
                              </a>
                            )}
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
            TAB 4: CERTIFICATES & CREDENTIALS (3-VIEW WORKFLOW)
            ==================================================================== */}
        {activeTab === 'certificates' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {/* Top Sub-Navigation + Binary PDF API Info Bar */}
            <div className="admin-card-compact" style={{ padding: '0.85rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setCertSubTab('records')}
                  className={certSubTab === 'records' ? 'admin-btn-primary' : 'admin-btn-secondary'}
                  style={{ padding: '0.42rem 0.85rem', fontSize: '0.78rem' }}
                >
                  Issued Records ({certificates.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCertSubTab('issue')}
                  className={certSubTab === 'issue' ? 'admin-btn-primary' : 'admin-btn-secondary'}
                  style={{ padding: '0.42rem 0.85rem', fontSize: '0.78rem' }}
                >
                  {editingCertId ? 'Edit Certificate' : '+ Issue Single'}
                </button>
                <button
                  type="button"
                  onClick={() => setCertSubTab('mass')}
                  className={certSubTab === 'mass' ? 'admin-btn-primary' : 'admin-btn-secondary'}
                  style={{ padding: '0.42rem 0.85rem', fontSize: '0.78rem' }}
                >
                  Mass Upload (.xlsx / .csv)
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="mono" style={{ fontSize: '0.71rem', color: '#a1a1aa', background: '#18181b', border: '1px solid #27272a', padding: '0.28rem 0.55rem', borderRadius: '5px' }}>
                  PDF API: /api/certificates/file?certificateID=&#123;ID&#125;
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/api/certificates/file?certificateID=`);
                    setCopiedApiHint(true);
                    setTimeout(() => setCopiedApiHint(false), 2000);
                  }}
                  className="admin-btn-secondary"
                  style={{ padding: '0.28rem 0.6rem', fontSize: '0.71rem' }}
                >
                  {copiedApiHint ? 'Copied!' : 'Copy PDF Endpoint'}
                </button>
              </div>
            </div>

            {/* VIEW 1: ISSUED RECORDS + BULK EDIT + BATCH ZIP */}
            {certSubTab === 'records' && (
              <div className="admin-card-compact">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.9rem' }}>
                  <h2 className="admin-section-heading" style={{ margin: 0 }}>
                    Issued Records ({filteredCertificates.length}{filteredCertificates.length !== certificates.length ? ` of ${certificates.length}` : ''})
                  </h2>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setShowBatchDownloadChoice((prev) => !prev)}
                      disabled={filteredCertificates.length === 0 || Boolean(batchDownloadProgress)}
                      className="admin-btn-primary"
                      style={{ padding: '0.34rem 0.75rem', fontSize: '0.74rem' }}
                    >
                      {batchDownloadProgress
                        ? `${batchDownloadProgress.mode === 'merged' ? 'Merging' : 'Zipping'} ${batchDownloadProgress.current}/${batchDownloadProgress.total}...`
                        : selectedCertIds.size > 0
                          ? `Download PDFs (${selectedCertIds.size})`
                          : 'Download PDFs'}
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCertsCsv}
                      disabled={filteredCertificates.length === 0}
                      className="admin-btn-secondary"
                      style={{ padding: '0.34rem 0.7rem', fontSize: '0.74rem' }}
                    >
                      Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => fetchCertificatesList()}
                      className="admin-btn-secondary"
                      style={{ padding: '0.34rem 0.7rem', fontSize: '0.74rem' }}
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Format Prompt: ZIP vs Single Merged PDF */}
                {showBatchDownloadChoice && !batchDownloadProgress && (
                  <div style={{
                    background: '#18181b',
                    border: '1px solid #3f3f46',
                    borderRadius: '8px',
                    padding: '0.8rem 1rem',
                    marginBottom: '0.9rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.6rem'
                  }}>
                    <span style={{ fontSize: '0.78rem', color: '#e4e4e7', fontWeight: 500 }}>
                      Download {selectedCertIds.size > 0 ? selectedCertIds.size : filteredCertificates.length} certificate(s) as:
                    </span>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleBatchDownload('zip')}
                        className="admin-btn-primary"
                        style={{ padding: '0.32rem 0.75rem', fontSize: '0.74rem' }}
                      >
                        Individual PDFs (ZIP)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBatchDownload('merged')}
                        className="admin-btn-secondary"
                        style={{ padding: '0.32rem 0.75rem', fontSize: '0.74rem' }}
                      >
                        All in Single PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowBatchDownloadChoice(false)}
                        className="admin-btn-secondary"
                        style={{ padding: '0.32rem 0.6rem', fontSize: '0.74rem' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Revoke Confirmation Prompt */}
                {pendingRevoke && (
                  <div style={{
                    background: 'rgba(127, 29, 29, 0.22)',
                    border: '1px solid #991b1b',
                    borderRadius: '8px',
                    padding: '0.85rem 1rem',
                    marginBottom: '0.9rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.6rem'
                  }}>
                    <span style={{ fontSize: '0.79rem', color: '#fecaca', fontWeight: 500 }}>
                      Confirm revoke &amp; permanent deletion of <strong>{pendingRevoke.label}</strong>?
                    </span>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={confirmPendingRevoke}
                        className="admin-btn-danger"
                        style={{ padding: '0.32rem 0.75rem', fontSize: '0.74rem' }}
                      >
                        Confirm Revoke
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingRevoke(null)}
                        className="admin-btn-secondary"
                        style={{ padding: '0.32rem 0.65rem', fontSize: '0.74rem' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Search & Filters Bar */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.6rem', alignItems: 'center', marginBottom: '0.95rem' }}>
                  <input
                    type="text"
                    placeholder="Search by name, Cert ID, roll no, event, or track..."
                    value={certSearch}
                    onChange={e => setCertSearch(e.target.value)}
                    className="admin-input"
                    style={{ padding: '0.48rem 0.75rem', fontSize: '0.82rem' }}
                  />
                  <select
                    value={certTypeFilter}
                    onChange={e => setCertTypeFilter(e.target.value)}
                    className="admin-select"
                    style={{ padding: '0.46rem 0.65rem', fontSize: '0.78rem' }}
                  >
                    <option value="all">All Types</option>
                    <option value="achievement">Achievement Only</option>
                    <option value="participation">Participation Only</option>
                  </select>
                  <select
                    value={certTrackFilter}
                    onChange={e => setCertTrackFilter(e.target.value)}
                    className="admin-select"
                    style={{ padding: '0.46rem 0.65rem', fontSize: '0.78rem' }}
                  >
                    <option value="all">All Tracks</option>
                    {availableCertTracks.map((trk) => (
                      <option key={trk} value={trk}>{trk}</option>
                    ))}
                  </select>
                  {filteredCertificates.length > 0 && (
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.76rem', color: '#d4d4d8', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap', padding: '0 0.25rem' }}>
                      <input
                        type="checkbox"
                        checked={allFilteredCertsSelected}
                        onChange={toggleSelectAllCerts}
                        style={{ accentColor: '#ffffff', width: '15px', height: '15px' }}
                      />
                      <span>Select All ({filteredCertificates.length})</span>
                    </label>
                  )}
                </div>

                {/* Bulk Modify Panel when 1+ Certificates Selected */}
                {selectedCertIds.size > 0 && (
                  <div style={{
                    background: '#18181b',
                    border: '1px solid #3f3f46',
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fafafa', fontFamily: 'var(--font-mono)' }}>
                        {selectedCertIds.size} SELECTED &bull; BULK EDIT
                      </span>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          disabled={isBulkModifying || Boolean(batchDownloadProgress) || isBulkSendingEmails}
                          onClick={() => setShowBatchDownloadChoice(true)}
                          className="admin-btn-secondary"
                          style={{ padding: '0.26rem 0.6rem', fontSize: '0.72rem' }}
                        >
                          {batchDownloadProgress
                            ? `${batchDownloadProgress.mode === 'merged' ? 'Merging' : 'Zipping'} ${batchDownloadProgress.current}/${batchDownloadProgress.total}...`
                            : `Download PDFs (${selectedCertIds.size})`}
                        </button>
                        <button
                          type="button"
                          disabled={isBulkModifying || isBulkSendingEmails}
                          onClick={handleBulkSendCertEmails}
                          className="admin-btn-secondary"
                          style={{ padding: '0.26rem 0.6rem', fontSize: '0.72rem' }}
                        >
                          {isBulkSendingEmails ? 'Sending Emails...' : `Send Emails (${selectedCertIds.size})`}
                        </button>
                        <button
                          type="button"
                          disabled={isBulkModifying}
                          onClick={handleBulkCertDelete}
                          className="admin-btn-danger"
                          style={{ padding: '0.26rem 0.6rem', fontSize: '0.72rem' }}
                        >
                          Revoke Selected
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCertIds(new Set())}
                          className="admin-btn-secondary"
                          style={{ padding: '0.26rem 0.6rem', fontSize: '0.72rem' }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.65rem' }}>
                      <div className="admin-form-group" style={{ margin: 0 }}>
                        <label className="admin-label">TYPE{selectedCertShared.mixedType ? ' (MIXED)' : ''}</label>
                        <select
                          value={bulkEditType}
                          onChange={e => setBulkEditType(e.target.value)}
                          className="admin-input"
                          style={{ padding: '0.38rem 0.55rem', fontSize: '0.78rem' }}
                        >
                          {selectedCertShared.mixedType && <option value="">-- Keep Mixed --</option>}
                          <option value="achievement">Achievement</option>
                          <option value="participation">Participation</option>
                        </select>
                      </div>

                      <div className="admin-form-group" style={{ margin: 0 }}>
                        <label className="admin-label">ISSUE DATE{selectedCertShared.mixedDate ? ' (MIXED)' : ''}</label>
                        <input
                          type="date"
                          value={bulkEditDate}
                          onChange={e => setBulkEditDate(e.target.value)}
                          className="admin-input"
                          style={{ padding: '0.36rem 0.55rem', fontSize: '0.78rem' }}
                        />
                      </div>

                      <div className="admin-form-group" style={{ margin: 0 }}>
                        <label className="admin-label">TRACK{selectedCertShared.mixedTrack ? ' (MIXED)' : ''}</label>
                        <input
                          type="text"
                          value={bulkEditTrack}
                          onChange={e => setBulkEditTrack(e.target.value)}
                          placeholder={selectedCertShared.mixedTrack ? 'Mixed (keep as is)' : 'Track...'}
                          className="admin-input"
                          style={{ padding: '0.38rem 0.55rem', fontSize: '0.78rem' }}
                        />
                      </div>

                      <div className="admin-form-group" style={{ margin: 0 }}>
                        <label className="admin-label">EVENT{selectedCertShared.mixedEvent ? ' (MIXED)' : ''}</label>
                        <input
                          type="text"
                          value={bulkEditEvent}
                          onChange={e => setBulkEditEvent(e.target.value)}
                          placeholder={selectedCertShared.mixedEvent ? 'Mixed (keep as is)' : 'Event name...'}
                          className="admin-input"
                          style={{ padding: '0.38rem 0.55rem', fontSize: '0.78rem' }}
                        />
                      </div>

                      <div className="admin-form-group" style={{ margin: 0 }}>
                        <label className="admin-label">ROLE / RANK{selectedCertShared.mixedRole ? ' (MIXED)' : ''}</label>
                        <input
                          type="text"
                          value={bulkEditRole}
                          onChange={e => setBulkEditRole(e.target.value)}
                          placeholder={selectedCertShared.mixedRole ? 'Mixed (keep as is)' : 'Role / Rank...'}
                          className="admin-input"
                          style={{ padding: '0.38rem 0.55rem', fontSize: '0.78rem' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.72rem', color: '#71717a' }}>
                        Only modified fields are updated; untouched fields remain as is.
                      </span>
                      <button
                        type="button"
                        disabled={isBulkModifying}
                        onClick={handleBulkCertApply}
                        className="admin-btn-primary"
                        style={{ padding: '0.38rem 0.95rem', fontSize: '0.78rem' }}
                      >
                        {isBulkModifying ? 'Applying...' : 'Apply Changes'}
                      </button>
                    </div>

                    {bulkFeedback.text && (
                      <div
                        style={{
                          fontSize: '0.76rem',
                          padding: '0.4rem 0.65rem',
                          borderRadius: '4px',
                          border: `1px solid ${bulkFeedback.type === 'error' ? '#7f1d1d' : '#14532d'}`,
                          background: bulkFeedback.type === 'error' ? 'rgba(127, 29, 29, 0.25)' : 'rgba(20, 83, 45, 0.25)',
                          color: bulkFeedback.type === 'error' ? '#fca5a5' : '#86efac'
                        }}
                      >
                        {bulkFeedback.text}
                      </div>
                    )}
                  </div>
                )}

                {certificatesLoading ? (
                  <div style={{ color: '#71717a', fontSize: '0.84rem', textAlign: 'center', padding: '2rem 0' }}>Loading records...</div>
                ) : filteredCertificates.length === 0 ? (
                  <div style={{ color: '#71717a', fontSize: '0.84rem', textAlign: 'center', padding: '2rem 0' }}>No certificates match your filters.</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '0.75rem' }}>
                    {filteredCertificates.map(cert => {
                      const checked = selectedCertIds.has(cert._id);
                      const isPart = String(cert.certificateType || 'participation').toLowerCase() === 'participation';
                      return (
                        <div
                          key={cert._id}
                          className="admin-item-card"
                          style={{
                            borderColor: checked ? '#fafafa' : undefined,
                            background: checked ? '#18181b' : undefined,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '0.55rem'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.55rem' }}>
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', minWidth: 0 }}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleCertSelect(cert._id)}
                                  aria-label={`Select ${cert.studentName}`}
                                  style={{ accentColor: '#ffffff', width: '15px', height: '15px', marginTop: '3px', flexShrink: 0 }}
                                />
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ color: '#fafafa', fontWeight: 600, fontSize: '0.92rem' }}>
                                    {cert.studentName}
                                  </div>
                                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#a1a1aa' }}>
                                    {cert.certificateId} {cert.rollNumber ? `• Roll: ${cert.rollNumber}` : ''}
                                  </div>
                                </div>
                              </div>
                              <span className="admin-badge" style={{
                                color: isPart ? '#38bdf8' : '#facc15',
                                borderColor: isPart ? 'rgba(56, 189, 248, 0.35)' : 'rgba(250, 204, 21, 0.35)',
                                background: isPart ? 'rgba(56, 189, 248, 0.12)' : 'rgba(250, 204, 21, 0.12)'
                              }}>
                                {isPart ? 'PARTICIPATION' : 'ACHIEVEMENT'}
                              </span>
                            </div>

                            <div style={{ fontSize: '0.78rem', color: '#d4d4d8', marginTop: '0.45rem', paddingLeft: '1.45rem' }}>
                              {cert.eventOrDomain}{cert.roleOrRank ? ` • ${cert.roleOrRank}` : ''}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#71717a', fontFamily: 'var(--font-mono)', marginTop: '0.2rem', paddingLeft: '1.45rem' }}>
                              {cert.track || 'General'} &bull; {cert.issueDate ? new Date(cert.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '0.4rem', paddingLeft: '1.45rem', flexWrap: 'wrap' }}>
                            <Link to={`/verify/${cert.certificateId}`} target="_blank" className="admin-btn-secondary" style={{ padding: '0.24rem 0.55rem', fontSize: '0.71rem' }}>
                              Verify &rarr;
                            </Link>
                            <a
                              href={`/api/certificates/file?certificateID=${encodeURIComponent(cert.certificateId)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="admin-btn-secondary"
                              style={{ padding: '0.24rem 0.55rem', fontSize: '0.71rem' }}
                            >
                              PDF &darr;
                            </a>
                            <button
                              type="button"
                              disabled={!cert.rollNumber || sendingCertEmailId === cert._id || isBulkSendingEmails}
                              onClick={() => handleSendSingleCertEmail(cert)}
                              title={cert.rollNumber ? 'Send confirmation email with PDF' : 'Roll Number required to derive @jmit.ac.in email'}
                              className="admin-btn-secondary"
                              style={{ padding: '0.24rem 0.55rem', fontSize: '0.71rem', opacity: !cert.rollNumber ? 0.45 : 1 }}
                            >
                              {sendingCertEmailId === cert._id ? 'Sending...' : 'Email'}
                            </button>
                            <button type="button" onClick={() => handleEditCert(cert)} className="admin-btn-secondary" style={{ padding: '0.24rem 0.55rem', fontSize: '0.71rem' }}>
                              Edit
                            </button>
                            <button type="button" onClick={() => handleDeleteCert(cert)} className="admin-btn-danger" style={{ padding: '0.24rem 0.55rem', fontSize: '0.71rem' }}>
                              Revoke
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* VIEW 2: ISSUE OR EDIT SINGLE CERTIFICATE */}
            {certSubTab === 'issue' && (
              <div className="admin-card-compact" style={{ maxWidth: '720px', width: '100%', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h2 className="admin-section-heading" style={{ margin: 0 }}>
                    {editingCertId ? 'Edit Certificate' : 'Issue Single Certificate'}
                  </h2>
                  {editingCertId && (
                    <button
                      type="button"
                      onClick={() => { resetCertForm(); setCertSubTab('records'); }}
                      className="admin-btn-secondary"
                      style={{ padding: '0.28rem 0.65rem', fontSize: '0.74rem' }}
                    >
                      &larr; Back to Records
                    </button>
                  )}
                </div>

                <form onSubmit={handleCertSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div className="admin-form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                      <label className="admin-label">CERTIFICATE ID *</label>
                      <button type="button" onClick={generateAutoCertId} className="admin-btn-secondary" style={{ padding: '0.2rem 0.55rem', fontSize: '0.7rem' }}>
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

                  <div className="admin-form-grid-2">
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

                  <div className="admin-form-grid-2">
                    <div className="admin-form-group">
                      <label className="admin-label">CERTIFICATE TYPE</label>
                      <select
                        value={certForm.certificateType}
                        onChange={e => setCertForm(p => ({ ...p, certificateType: e.target.value }))}
                        className="admin-select"
                      >
                        <option value="achievement">Achievement (Certificate of Achievement)</option>
                        <option value="participation">Participation (Certificate of Participation)</option>
                      </select>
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

                  <div className="admin-form-grid-2">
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

                  <div style={{ display: 'flex', gap: '0.55rem', marginTop: '0.25rem' }}>
                    <button 
                      type="submit" 
                      disabled={isSubmittingCert}
                      className="btn-white btn-sm" 
                      style={{ 
                        flex: 1, 
                        justifyContent: 'center', 
                        padding: '0.6rem',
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
                        onClick={() => { resetCertForm(); setCertSubTab('records'); }} 
                        disabled={isSubmittingCert}
                        className="btn-outline btn-sm" 
                        style={{ padding: '0.6rem 0.95rem' }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}

            {/* VIEW 3: MASS EXCEL / CSV UPLOAD */}
            {certSubTab === 'mass' && (
              <div className="admin-card-compact">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.75rem' }}>
                  <h2 className="admin-section-heading" style={{ margin: 0 }}>
                    Mass Upload (Excel / CSV)
                  </h2>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <button type="button" onClick={downloadSampleCertCsv} className="admin-btn-secondary" style={{ padding: '0.3rem 0.65rem', fontSize: '0.74rem' }}>
                      Demo CSV
                    </button>
                    <button type="button" onClick={downloadSampleCertXlsx} className="admin-btn-secondary" style={{ padding: '0.3rem 0.65rem', fontSize: '0.74rem' }}>
                      Demo Excel (.xlsx)
                    </button>
                  </div>
                </div>

                <p style={{ color: '#a1a1aa', fontSize: '0.8rem', lineHeight: 1.5, marginBottom: '1rem' }}>
                  Upload an <code>.xlsx</code>, <code>.xls</code>, or <code>.csv</code> sheet. Column 1 can be either Certificate ID or Name (IDs auto-generate if omitted). Any blank Event, Role, Track, or Issue Date cells inherit from the fallback defaults below.
                </p>

                {/* Fallback Defaults for Blank Sheet Columns */}
                <div style={{ background: '#18181b', border: '1px solid #27272a', borderRadius: '8px', padding: '0.85rem', marginBottom: '1rem' }}>
                  <div className="admin-label" style={{ marginBottom: '0.55rem' }}>FALLBACK DEFAULTS FOR BLANK SHEET CELLS</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.6rem' }}>
                    <input
                      type="text"
                      value={certForm.eventOrDomain}
                      onChange={e => setCertForm(p => ({ ...p, eventOrDomain: e.target.value }))}
                      placeholder="Default Event..."
                      className="admin-input"
                      style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                    />
                    <input
                      type="text"
                      value={certForm.roleOrRank}
                      onChange={e => setCertForm(p => ({ ...p, roleOrRank: e.target.value }))}
                      placeholder="Default Role..."
                      className="admin-input"
                      style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                    />
                    <input
                      type="text"
                      value={certForm.track}
                      onChange={e => setCertForm(p => ({ ...p, track: e.target.value }))}
                      placeholder="Default Track..."
                      className="admin-input"
                      style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                    />
                    <input
                      type="date"
                      value={certForm.issueDate}
                      onChange={e => setCertForm(p => ({ ...p, issueDate: e.target.value }))}
                      className="admin-input"
                      style={{ padding: '0.38rem 0.6rem', fontSize: '0.78rem' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <label htmlFor="cert-bulk-upload" className="admin-btn-primary" style={{ cursor: 'pointer', padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}>
                    Choose .xlsx / .csv File
                  </label>
                  <input
                    id="cert-bulk-upload"
                    type="file"
                    accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                    onChange={handleCertFileSelect}
                    style={{ display: 'none' }}
                  />
                  {certBulkData && (
                    <button
                      type="button"
                      onClick={() => setCertBulkData(null)}
                      className="admin-btn-secondary"
                      style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
                    >
                      Clear File
                    </button>
                  )}
                </div>

                {certBulkData && (
                  <div style={{ marginTop: '1rem', borderTop: '1px solid #27272a', paddingTop: '0.9rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.65rem' }}>
                      <span style={{ fontSize: '0.82rem', color: '#fafafa', fontWeight: 600 }}>
                        {certBulkData.fileName} ({certBulkData.rows.length} rows)
                      </span>
                      <span className="admin-badge">
                        {certBulkData.firstColMode === 'certificateId' ? 'Col 1: Using Provided IDs' : 'Col 1: Name (Auto-Generating IDs)'}
                      </span>
                    </div>

                    <div style={{ overflowX: 'auto', border: '1px solid #27272a', borderRadius: '6px', marginBottom: '0.85rem' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ background: '#18181b', color: '#a1a1aa', fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
                            <th style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #27272a' }}>Cert ID</th>
                            <th style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #27272a' }}>Name</th>
                            <th style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #27272a' }}>Roll No</th>
                            <th style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #27272a' }}>Event</th>
                            <th style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #27272a' }}>Issue Date</th>
                            <th style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #27272a' }}>Type</th>
                          </tr>
                        </thead>
                        <tbody>
                          {certBulkData.rows.slice(0, 10).map((r, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid #18181b' }}>
                              <td style={{ padding: '0.45rem 0.65rem', fontFamily: 'var(--font-mono)', color: r.certificateId ? '#fafafa' : '#71717a' }}>
                                {r.certificateId || 'Auto-Gen'}
                              </td>
                              <td style={{ padding: '0.45rem 0.65rem', color: '#fafafa' }}>{r.studentName}</td>
                              <td style={{ padding: '0.45rem 0.65rem', color: '#a1a1aa' }}>{r.rollNumber || '—'}</td>
                              <td style={{ padding: '0.45rem 0.65rem', color: '#a1a1aa' }}>{r.eventOrDomain || certForm.eventOrDomain}</td>
                              <td style={{ padding: '0.45rem 0.65rem', fontFamily: 'var(--font-mono)', color: '#a1a1aa', fontSize: '0.72rem' }}>
                                {r.issueDate || certForm.issueDate || new Date().toISOString().slice(0, 10)}
                              </td>
                              <td style={{ padding: '0.45rem 0.65rem', fontFamily: 'var(--font-mono)', color: '#d4d4d8', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                                {r.certificateType || 'participation'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {certBulkData.rows.length > 10 && (
                        <div style={{ padding: '0.4rem 0.65rem', fontSize: '0.74rem', color: '#71717a', background: '#09090b' }}>
                          + {certBulkData.rows.length - 10} more row(s)...
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isBulkIssuing}
                      onClick={handleBulkCertIssue}
                      className="admin-btn-primary"
                      style={{ width: '100%', padding: '0.55rem' }}
                    >
                      {isBulkIssuing ? 'Generating Certificates...' : `Issue ${certBulkData.rows.length} Certificates`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {/* ====================================================================
            TAB 5: ACCOUNTS & ROLES (SUPERUSER ONLY)
            ==================================================================== */}
        {activeTab === 'staff' && currentUser?.isSuperuser && (
          <div className="admin-split-grid">
            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 className="admin-section-heading" style={{ margin: 0 }}>
                  {editingStaffId ? 'Edit Account' : 'Create Admin / Operator'}
                </h2>
                {editingStaffId && (
                  <button type="button" onClick={resetStaffForm} className="admin-btn-secondary" style={{ padding: '0.28rem 0.6rem', fontSize: '0.72rem' }}>
                    + New
                  </button>
                )}
              </div>

              <form onSubmit={handleStaffSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="admin-form-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-label">USERNAME *</label>
                    <input
                      type="text"
                      value={staffForm.username}
                      onChange={(e) => setStaffForm((p) => ({ ...p, username: e.target.value }))}
                      placeholder="e.g. yash.ops"
                      required
                      disabled={Boolean(editingStaffId)}
                      className="admin-input"
                      style={{ fontFamily: 'var(--font-mono)', opacity: editingStaffId ? 0.6 : 1 }}
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-label">DISPLAY NAME *</label>
                    <input
                      type="text"
                      value={staffForm.displayName}
                      onChange={(e) => setStaffForm((p) => ({ ...p, displayName: e.target.value }))}
                      placeholder="e.g. Yash Mehla"
                      required
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-form-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-label">
                      {editingStaffId ? 'NEW PASSWORD (OPTIONAL)' : 'PASSWORD * (MIN 8)'}
                    </label>
                    <input
                      type="password"
                      value={staffForm.password}
                      onChange={(e) => setStaffForm((p) => ({ ...p, password: e.target.value }))}
                      placeholder={editingStaffId ? 'Leave blank to keep current' : 'Set initial password'}
                      required={!editingStaffId}
                      minLength={editingStaffId ? undefined : 8}
                      className="admin-input"
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-label">ROLE TITLE</label>
                    <input
                      type="text"
                      value={staffForm.roleLabel}
                      onChange={(e) => setStaffForm((p) => ({ ...p, roleLabel: e.target.value }))}
                      placeholder="e.g. Admin / Certificate Lead"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                    <label className="admin-label" style={{ margin: 0 }}>MODULE PERMISSIONS</label>
                    <button
                      type="button"
                      onClick={() => {
                        const allKeys = PERMISSION_OPTIONS.map((o) => o.key);
                        const hasAll = staffForm.permissions.length === allKeys.length;
                        setStaffForm((p) => ({
                          ...p,
                          permissions: hasAll ? [] : allKeys,
                          roleLabel: hasAll ? 'Operator' : 'Admin'
                        }));
                      }}
                      className="admin-btn-secondary"
                      style={{ padding: '0.18rem 0.52rem', fontSize: '0.68rem' }}
                    >
                      {staffForm.permissions.length === PERMISSION_OPTIONS.length ? 'Clear All' : 'Select All (Full Admin)'}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.5rem' }}>
                    {PERMISSION_OPTIONS.map((opt) => {
                      const checked = staffForm.permissions.includes(opt.key);
                      return (
                        <label
                          key={opt.key}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.5rem 0.65rem',
                            borderRadius: '6px',
                            border: checked ? '1px solid #fafafa' : '1px solid #27272a',
                            background: checked ? '#18181b' : '#09090b',
                            color: checked ? '#fafafa' : '#a1a1aa',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            userSelect: 'none'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleStaffPermission(opt.key)}
                            style={{ accentColor: '#ffffff', width: '15px', height: '15px' }}
                          />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {pendingStaffConfirm && editingStaffId && (
                  <div style={{
                    background: '#18181b',
                    border: '1px solid #52525b',
                    borderRadius: '6px',
                    padding: '0.7rem 0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <span style={{ fontSize: '0.78rem', color: '#fafafa' }}>
                      Confirm updating roles &amp; settings for <strong>@{staffForm.username}</strong>?
                    </span>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        disabled={isSubmittingStaff}
                        onClick={executeStaffSave}
                        className="admin-btn-primary"
                        style={{ padding: '0.28rem 0.65rem', fontSize: '0.72rem' }}
                      >
                        {isSubmittingStaff ? 'Saving...' : 'Confirm Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingStaffConfirm(false)}
                        className="admin-btn-secondary"
                        style={{ padding: '0.28rem 0.6rem', fontSize: '0.72rem' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" disabled={isSubmittingStaff} className="admin-btn-primary" style={{ flex: 1 }}>
                    {isSubmittingStaff ? 'Saving...' : editingStaffId ? 'Update Account' : 'Create Account'}
                  </button>
                  {editingStaffId && (
                    <button type="button" onClick={resetStaffForm} className="admin-btn-secondary">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-card-compact">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <h3 className="admin-section-heading">Accounts ({staffUsers.length})</h3>
                <button type="button" onClick={() => fetchStaffUsersList()} className="admin-btn-secondary" style={{ padding: '0.28rem 0.6rem', fontSize: '0.72rem' }}>
                  Refresh
                </button>
              </div>

              {staffLoading ? (
                <div style={{ color: '#71717a', fontSize: '0.82rem', textAlign: 'center', padding: '1.5rem 0' }}>Loading accounts...</div>
              ) : staffUsers.length === 0 ? (
                <div style={{ color: '#71717a', fontSize: '0.82rem', textAlign: 'center', padding: '1.5rem 0' }}>No operator accounts created yet.</div>
              ) : (
                <div className="admin-list-container">
                  {staffUsers.map((u) => (
                    <div key={u._id} className="admin-item-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <div>
                          <div style={{ color: '#fafafa', fontWeight: 600, fontSize: '0.9rem' }}>{u.displayName}</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#a1a1aa' }}>
                            @{u.username} &bull; {u.roleLabel || 'Operator'}
                          </div>
                        </div>
                        <span
                          className="admin-badge"
                          style={{
                            color: u.active ? '#6ee7b7' : '#fda4af',
                            borderColor: u.active ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)',
                            background: u.active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)'
                          }}
                        >
                          {u.active ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                        {(u.permissions || []).length === 0 ? (
                          <span style={{ fontSize: '0.72rem', color: '#71717a' }}>No permissions assigned</span>
                        ) : (
                          PERMISSION_OPTIONS.filter((opt) => u.permissions.includes(opt.key)).map((opt) => (
                            <span key={opt.key} className="admin-badge" style={{ fontSize: '0.64rem', padding: '0.14rem 0.45rem' }}>
                              {opt.label}
                            </span>
                          ))
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStaffId(u._id);
                            setPendingStaffConfirm(false);
                            setStaffForm({
                              username: u.username,
                              displayName: u.displayName,
                              password: '',
                              roleLabel: u.roleLabel || 'Operator',
                              permissions: Array.isArray(u.permissions) ? u.permissions : []
                            });
                            window.scrollTo({ top: 180, behavior: 'smooth' });
                          }}
                          className="admin-btn-secondary"
                          style={{ padding: '0.22rem 0.55rem', fontSize: '0.72rem' }}
                        >
                          Edit Roles &amp; Password
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStaffActive(u)}
                          className="admin-btn-secondary"
                          style={{ padding: '0.22rem 0.55rem', fontSize: '0.72rem' }}
                        >
                          {u.active ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStaff(u)}
                          className="admin-btn-danger"
                          style={{ padding: '0.22rem 0.55rem', fontSize: '0.72rem' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 6: TOP TICKER & HOME PROJECT SHOWCASE SETTINGS
            ==================================================================== */}
        {activeTab === 'site' && hasPerm('operations') && (
          <form onSubmit={handleSaveSiteConfig} style={{ display: 'grid', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#fafafa' }}>Top Ticker &amp; Home Project Showcase</h2>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: '#a1a1aa' }}>
                  Configure the scrolling announcement bar above the navbar and the circular project logo ribbon on the home page.
                </p>
              </div>
              <button type="submit" className="admin-btn-primary" disabled={savingSiteConfig || siteConfigLoading}>
                {savingSiteConfig ? 'Saving...' : 'Save Site Settings'}
              </button>
            </div>

            {/* Section 1: Top Announcement Ticker */}
            <div className="admin-panel" style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: '#fafafa' }}>1. Top Announcement Ticker (Above Navbar)</h3>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#a1a1aa' }}>
                    Continuous scrolling bar at the very top of every page.
                  </p>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', color: '#e4e4e7', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={siteConfig.tickerEnabled}
                    onChange={(e) => setSiteConfig((prev) => ({ ...prev, tickerEnabled: e.target.checked }))}
                  />
                  Enable Top Ticker
                </label>
              </div>

              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {siteConfig.tickerItems.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '110px 1fr 1fr auto',
                      gap: '0.55rem',
                      alignItems: 'center',
                      padding: '0.65rem',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid #27272a'
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Badge (e.g. NEW)"
                      value={item.badge || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          tickerItems: prev.tickerItems.map((it, i) => (i === idx ? { ...it, badge: val } : it))
                        }));
                      }}
                      className="admin-input"
                    />
                    <input
                      type="text"
                      placeholder="Announcement text *"
                      value={item.text || ''}
                      required
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          tickerItems: prev.tickerItems.map((it, i) => (i === idx ? { ...it, text: val } : it))
                        }));
                      }}
                      className="admin-input"
                    />
                    <input
                      type="text"
                      placeholder="Optional link (/domains or https://...)"
                      value={item.link || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          tickerItems: prev.tickerItems.map((it, i) => (i === idx ? { ...it, link: val } : it))
                        }));
                      }}
                      className="admin-input"
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <label style={{ fontSize: '0.75rem', color: '#a1a1aa', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <input
                          type="checkbox"
                          checked={item.active !== false}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSiteConfig((prev) => ({
                              ...prev,
                              tickerItems: prev.tickerItems.map((it, i) => (i === idx ? { ...it, active: checked } : it))
                            }));
                          }}
                        />
                        On
                      </label>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          if (idx === 0) return;
                          setSiteConfig((prev) => {
                            const next = [...prev.tickerItems];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            return { ...prev, tickerItems: next };
                          });
                        }}
                        className="admin-btn-secondary"
                        style={{ padding: '0.22rem 0.45rem', fontSize: '0.72rem' }}
                        title="Move Up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === siteConfig.tickerItems.length - 1}
                        onClick={() => {
                          if (idx === siteConfig.tickerItems.length - 1) return;
                          setSiteConfig((prev) => {
                            const next = [...prev.tickerItems];
                            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                            return { ...prev, tickerItems: next };
                          });
                        }}
                        className="admin-btn-secondary"
                        style={{ padding: '0.22rem 0.45rem', fontSize: '0.72rem' }}
                        title="Move Down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSiteConfig((prev) => ({
                            ...prev,
                            tickerItems: prev.tickerItems.filter((_, i) => i !== idx)
                          }))
                        }
                        className="admin-btn-danger"
                        style={{ padding: '0.22rem 0.5rem', fontSize: '0.72rem' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    setSiteConfig((prev) => ({
                      ...prev,
                      tickerItems: [...prev.tickerItems, { badge: '', text: '', link: '', active: true }]
                    }))
                  }
                  className="admin-btn-secondary"
                >
                  + Add Ticker Item
                </button>
              </div>
            </div>

            {/* Section 2: Home Project Showcase Ribbon */}
            <div className="admin-panel" style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: '#fafafa' }}>2. Home Page Project Showcase Ribbon</h3>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#a1a1aa' }}>
                    Circular scrolling ribbon on the homepage showing each project&apos;s logo, tiny subtext, and redirect link.
                  </p>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', color: '#e4e4e7', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={siteConfig.showcaseEnabled}
                    onChange={(e) => setSiteConfig((prev) => ({ ...prev, showcaseEnabled: e.target.checked }))}
                  />
                  Enable Project Showcase
                </label>
              </div>

              <div style={{ maxWidth: '340px' }}>
                <label style={{ display: 'block', fontSize: '0.76rem', color: '#a1a1aa', marginBottom: '0.3rem' }}>
                  Ribbon Eyebrow Label (optional)
                </label>
                <input
                  type="text"
                  placeholder="ECOSYSTEM & PROJECTS"
                  value={siteConfig.showcaseLabel || ''}
                  onChange={(e) => setSiteConfig((prev) => ({ ...prev, showcaseLabel: e.target.value }))}
                  className="admin-input"
                />
              </div>

              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {siteConfig.showcaseProjects.map((proj, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '52px 1fr 1fr 1.2fr 1.2fr auto',
                      gap: '0.55rem',
                      alignItems: 'center',
                      padding: '0.65rem',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid #27272a'
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '36px',
                        borderRadius: '6px',
                        background: '#09090b',
                        border: '1px solid #27272a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}
                    >
                      {proj.logoUrl ? (
                        <img
                          src={proj.logoUrl}
                          alt={proj.name || 'Logo'}
                          style={{ maxWidth: '38px', maxHeight: '28px', objectFit: 'contain' }}
                        />
                      ) : (
                        <span style={{ fontSize: '0.65rem', color: '#71717a' }}>Logo</span>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Project name"
                      value={proj.name || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          showcaseProjects: prev.showcaseProjects.map((p, i) => (i === idx ? { ...p, name: val } : p))
                        }));
                      }}
                      className="admin-input"
                    />
                    <input
                      type="text"
                      placeholder="Display subtext below logo (optional)"
                      value={proj.subtext || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          showcaseProjects: prev.showcaseProjects.map((p, i) => (i === idx ? { ...p, subtext: val } : p))
                        }));
                      }}
                      className="admin-input"
                    />
                    <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Logo URL (/assets/... or https://...) *"
                        value={proj.logoUrl || ''}
                        required
                        onChange={(e) => {
                          const val = e.target.value;
                          setSiteConfig((prev) => ({
                            ...prev,
                            showcaseProjects: prev.showcaseProjects.map((p, i) => (i === idx ? { ...p, logoUrl: val } : p))
                          }));
                        }}
                        className="admin-input"
                        style={{ flex: 1, minWidth: 0 }}
                      />
                      <label
                        className="admin-btn-secondary"
                        style={{
                          padding: '0.36rem 0.55rem',
                          fontSize: '0.72rem',
                          cursor: uploadingShowcaseKey === `showcaseProjects:${idx}` ? 'wait' : 'pointer',
                          whiteSpace: 'nowrap',
                          flexShrink: 0
                        }}
                        title="Upload logo to ImageKit"
                      >
                        {uploadingShowcaseKey === `showcaseProjects:${idx}` ? 'Uploading...' : 'Upload'}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingShowcaseKey === `showcaseProjects:${idx}`}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleSiteLogoUpload('showcaseProjects', idx, f);
                            e.target.value = '';
                          }}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder="Redirect URL (https://... or /path)"
                      value={proj.redirectUrl || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          showcaseProjects: prev.showcaseProjects.map((p, i) => (i === idx ? { ...p, redirectUrl: val } : p))
                        }));
                      }}
                      className="admin-input"
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <label style={{ fontSize: '0.75rem', color: '#a1a1aa', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <input
                          type="checkbox"
                          checked={proj.active !== false}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSiteConfig((prev) => ({
                              ...prev,
                              showcaseProjects: prev.showcaseProjects.map((p, i) => (i === idx ? { ...p, active: checked } : p))
                            }));
                          }}
                        />
                        On
                      </label>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          if (idx === 0) return;
                          setSiteConfig((prev) => {
                            const next = [...prev.showcaseProjects];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            return { ...prev, showcaseProjects: next };
                          });
                        }}
                        className="admin-btn-secondary"
                        style={{ padding: '0.22rem 0.45rem', fontSize: '0.72rem' }}
                        title="Move Up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === siteConfig.showcaseProjects.length - 1}
                        onClick={() => {
                          if (idx === siteConfig.showcaseProjects.length - 1) return;
                          setSiteConfig((prev) => {
                            const next = [...prev.showcaseProjects];
                            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                            return { ...prev, showcaseProjects: next };
                          });
                        }}
                        className="admin-btn-secondary"
                        style={{ padding: '0.22rem 0.45rem', fontSize: '0.72rem' }}
                        title="Move Down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSiteConfig((prev) => ({
                            ...prev,
                            showcaseProjects: prev.showcaseProjects.filter((_, i) => i !== idx)
                          }))
                        }
                        className="admin-btn-danger"
                        style={{ padding: '0.22rem 0.5rem', fontSize: '0.72rem' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    setSiteConfig((prev) => ({
                      ...prev,
                      showcaseProjects: [
                        ...prev.showcaseProjects,
                        { name: '', subtext: '', logoUrl: '/assets/logo.png', redirectUrl: '', active: true }
                      ]
                    }))
                  }
                  className="admin-btn-secondary"
                >
                  + Add Project
                </button>
              </div>
            </div>

            {/* Section 3: Home Partner Logos Ribbon (Logos Only) */}
            <div className="admin-panel" style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: '#fafafa' }}>3. Home Page Partners Ribbon (Logos Only)</h3>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#a1a1aa' }}>
                    Compact circular ribbon displaying partner logos only (no subtext below logos) with optional redirect URLs.
                  </p>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', color: '#e4e4e7', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={siteConfig.partnerShowcaseEnabled}
                    onChange={(e) => setSiteConfig((prev) => ({ ...prev, partnerShowcaseEnabled: e.target.checked }))}
                  />
                  Enable Partners Ribbon
                </label>
              </div>

              <div style={{ maxWidth: '340px' }}>
                <label style={{ display: 'block', fontSize: '0.76rem', color: '#a1a1aa', marginBottom: '0.3rem' }}>
                  Partners Ribbon Eyebrow Label (optional)
                </label>
                <input
                  type="text"
                  placeholder="PARTNERS & SUPPORTERS"
                  value={siteConfig.partnerShowcaseLabel || ''}
                  onChange={(e) => setSiteConfig((prev) => ({ ...prev, partnerShowcaseLabel: e.target.value }))}
                  className="admin-input"
                />
              </div>

              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {siteConfig.partnerProjects.map((partner, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '52px 1fr 1.3fr 1.1fr auto',
                      gap: '0.55rem',
                      alignItems: 'center',
                      padding: '0.65rem',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid #27272a'
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '36px',
                        borderRadius: '6px',
                        background: '#09090b',
                        border: '1px solid #27272a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}
                    >
                      {partner.logoUrl ? (
                        <img
                          src={partner.logoUrl}
                          alt={partner.name || 'Partner Logo'}
                          style={{ maxWidth: '38px', maxHeight: '28px', objectFit: 'contain' }}
                        />
                      ) : (
                        <span style={{ fontSize: '0.65rem', color: '#71717a' }}>Logo</span>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Partner name (tooltip / alt)"
                      value={partner.name || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          partnerProjects: prev.partnerProjects.map((p, i) => (i === idx ? { ...p, name: val } : p))
                        }));
                      }}
                      className="admin-input"
                    />
                    <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Logo URL (/assets/... or https://...) *"
                        value={partner.logoUrl || ''}
                        required
                        onChange={(e) => {
                          const val = e.target.value;
                          setSiteConfig((prev) => ({
                            ...prev,
                            partnerProjects: prev.partnerProjects.map((p, i) => (i === idx ? { ...p, logoUrl: val } : p))
                          }));
                        }}
                        className="admin-input"
                        style={{ flex: 1, minWidth: 0 }}
                      />
                      <label
                        className="admin-btn-secondary"
                        style={{
                          padding: '0.36rem 0.55rem',
                          fontSize: '0.72rem',
                          cursor: uploadingShowcaseKey === `partnerProjects:${idx}` ? 'wait' : 'pointer',
                          whiteSpace: 'nowrap',
                          flexShrink: 0
                        }}
                        title="Upload partner logo to ImageKit"
                      >
                        {uploadingShowcaseKey === `partnerProjects:${idx}` ? 'Uploading...' : 'Upload'}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingShowcaseKey === `partnerProjects:${idx}`}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleSiteLogoUpload('partnerProjects', idx, f);
                            e.target.value = '';
                          }}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder="Redirect URL (https://... or /path)"
                      value={partner.redirectUrl || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSiteConfig((prev) => ({
                          ...prev,
                          partnerProjects: prev.partnerProjects.map((p, i) => (i === idx ? { ...p, redirectUrl: val } : p))
                        }));
                      }}
                      className="admin-input"
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <label style={{ fontSize: '0.75rem', color: '#a1a1aa', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <input
                          type="checkbox"
                          checked={partner.active !== false}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSiteConfig((prev) => ({
                              ...prev,
                              partnerProjects: prev.partnerProjects.map((p, i) => (i === idx ? { ...p, active: checked } : p))
                            }));
                          }}
                        />
                        On
                      </label>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          if (idx === 0) return;
                          setSiteConfig((prev) => {
                            const next = [...prev.partnerProjects];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            return { ...prev, partnerProjects: next };
                          });
                        }}
                        className="admin-btn-secondary"
                        style={{ padding: '0.22rem 0.45rem', fontSize: '0.72rem' }}
                        title="Move Up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === siteConfig.partnerProjects.length - 1}
                        onClick={() => {
                          if (idx === siteConfig.partnerProjects.length - 1) return;
                          setSiteConfig((prev) => {
                            const next = [...prev.partnerProjects];
                            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                            return { ...prev, partnerProjects: next };
                          });
                        }}
                        className="admin-btn-secondary"
                        style={{ padding: '0.22rem 0.45rem', fontSize: '0.72rem' }}
                        title="Move Down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSiteConfig((prev) => ({
                            ...prev,
                            partnerProjects: prev.partnerProjects.filter((_, i) => i !== idx)
                          }))
                        }
                        className="admin-btn-danger"
                        style={{ padding: '0.22rem 0.5rem', fontSize: '0.72rem' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    setSiteConfig((prev) => ({
                      ...prev,
                      partnerProjects: [
                        ...prev.partnerProjects,
                        { name: '', logoUrl: '/assets/logo.png', redirectUrl: '', active: true }
                      ]
                    }))
                  }
                  className="admin-btn-secondary"
                >
                  + Add Partner
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}


