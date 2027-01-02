import axios from 'axios';

const API_BASE = '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Client In-Memory SWR Cache + In-Flight Request Deduplication
const memoryCache = new Map();
const inFlightRequests = new Map();
const CLIENT_CACHE_TTL_MS = 15000;

// Articles API with smart polymorphic parameter support (page, limit) or (page, search, limit)
export const getArticles = async (page = 1, searchOrLimit = '', maybeLimit = 10, bypassCache = false) => {
  let search = '';
  let limit = 10;

  if (typeof searchOrLimit === 'number') {
    limit = searchOrLimit;
    search = typeof maybeLimit === 'string' ? maybeLimit : '';
  } else {
    search = searchOrLimit || '';
    limit = typeof maybeLimit === 'number' ? maybeLimit : 10;
  }

  const cacheKey = `articles_p${page}_s${search}_l${limit}`;
  const cached = memoryCache.get(cacheKey);

  // Return cached immediately if fresher than 15 seconds (unless bypassed)
  if (!bypassCache && cached && Date.now() - cached.timestamp < CLIENT_CACHE_TTL_MS) {
    return cached.data;
  }

  const params = { page, limit };
  if (search) params.search = search;
  if (bypassCache) params._t = Date.now();

  const res = await api.get('/articles', { params });
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};

export const getArticleById = async (id, bypassCache = false) => {
  const cacheKey = `article_${id}`;
  const cached = memoryCache.get(cacheKey);

  if (!bypassCache && cached && Date.now() - cached.timestamp < CLIENT_CACHE_TTL_MS) {
    return cached.data;
  }

  const params = bypassCache ? { _t: Date.now() } : {};
  const res = await api.get(`/articles/${id}`, { params });
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};


export const verifyAdmin = async (adminKey) => {
  const res = await api.post('/articles/verify-admin', {}, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const loginAdmin = async ({ username, password }) => {
  const res = await api.post('/admin/login', { username, password });
  return res.data;
};

export const getAdminMe = async (adminKey) => {
  const res = await api.get('/admin/me', {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const changeAdminPassword = async (payload, adminKey) => {
  const res = await api.post('/admin/change-password', payload, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const getAdminUsers = async (adminKey) => {
  const res = await api.get('/admin/users', {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const createAdminUser = async (payload, adminKey) => {
  const res = await api.post('/admin/users', payload, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const updateAdminUser = async (id, payload, adminKey) => {
  const res = await api.patch(`/admin/users/${id}`, payload, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const deleteAdminUser = async (id, adminKey) => {
  const res = await api.delete(`/admin/users/${id}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const createArticle = async (articleData, adminKey) => {
  memoryCache.clear(); // Bust client cache on mutation
  const res = await api.post('/articles', articleData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const updateArticle = async (id, articleData, adminKey) => {
  memoryCache.clear(); // Bust client cache on mutation
  const res = await api.put(`/articles/${id}`, articleData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const deleteArticle = async (id, adminKey) => {
  memoryCache.clear(); // Bust client cache on mutation
  const res = await api.delete(`/articles/${id}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

// Members API with cache
export const getMembers = async (domain = 'all', bypassCache = false) => {
  const cacheKey = `members_${domain}`;
  const cached = memoryCache.get(cacheKey);

  if (!bypassCache && cached && Date.now() - cached.timestamp < CLIENT_CACHE_TTL_MS) {
    return cached.data;
  }

  const params = { domain };
  if (bypassCache) params._t = Date.now();
  const res = await api.get('/members', { params });
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};

export const getMembersAdmin = async (adminKey) => {
  const res = await api.get('/members/admin', {
    headers: { 'x-admin-key': adminKey },
    params: { _t: Date.now() }
  });
  return res.data;
};

export const createMember = async (memberData, adminKey) => {
  memoryCache.clear();
  const res = await api.post('/members', memberData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const updateMember = async (id, memberData, adminKey) => {
  memoryCache.clear();
  const res = await api.put(`/members/${id}`, memberData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const uploadMemberPhoto = async ({ fileData, fileName, folder = '/CodeLABS/Members' }, adminKey) => {
  const res = await api.post(
    '/members/upload-photo',
    { fileData, fileName, folder },
    { headers: { 'x-admin-key': adminKey } }
  );
  return res.data;
};

export const deleteMemberPhoto = async (fileId, adminKey) => {
  const res = await api.delete(`/members/upload-photo/${encodeURIComponent(fileId)}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const uploadArticleImage = async ({ fileData, fileName, folder = '/CodeLABS/Newsroom' }, adminKey) => {
  const res = await api.post(
    '/articles/upload-image',
    { fileData, fileName, folder },
    { headers: { 'x-admin-key': adminKey } }
  );
  return res.data;
};

export const deleteArticleImage = async (fileId, adminKey) => {
  const res = await api.delete(`/articles/upload-image/${encodeURIComponent(fileId)}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const mergeMemberAvatar = async (id, adminKey) => {
  memoryCache.clear();
  const res = await api.post(`/members/${id}/merge-avatar`, {}, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const mergeAllMemberAvatars = async (adminKey) => {
  memoryCache.clear();
  const res = await api.post('/members/merge-avatars', {}, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const deleteMember = async (id, adminKey) => {
  memoryCache.clear();
  const res = await api.delete(`/members/${id}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

// Events API with cache
export const getEvents = async (bypassCache = false) => {
  const cacheKey = 'events_all';
  const cached = memoryCache.get(cacheKey);

  if (!bypassCache && cached && Date.now() - cached.timestamp < CLIENT_CACHE_TTL_MS) {
    return cached.data;
  }

  const params = bypassCache ? { _t: Date.now() } : {};
  const res = await api.get('/events', { params });
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};

export const createEvent = async (eventData, adminKey) => {
  memoryCache.clear();
  const res = await api.post('/events', eventData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const updateEvent = async (id, eventData, adminKey) => {
  memoryCache.clear();
  const res = await api.put(`/events/${id}`, eventData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const deleteEvent = async (id, adminKey) => {
  memoryCache.clear();
  const res = await api.delete(`/events/${id}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

// Certificates API
export const verifyCertificate = async (certId) => {
  const res = await api.get(`/certificates/${encodeURIComponent(certId)}`);
  return res.data;
};

export const getCertificates = async (search = '', track = 'all', adminKey) => {
  const params = {};
  if (search) params.search = search;
  if (track && track !== 'all') params.track = track;

  const res = await api.get('/certificates', {
    params,
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const createCertificate = async (certData, adminKey) => {
  const res = await api.post('/certificates', certData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const bulkCreateCertificates = async (payload, adminKey) => {
  const res = await api.post('/certificates/bulk', payload, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const bulkUpdateCertificates = async ({ ids, updates }, adminKey) => {
  const res = await api.patch('/certificates/bulk-update', { ids, updates }, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const bulkDeleteCertificates = async (ids, adminKey) => {
  const res = await api.post('/certificates/bulk-delete', { ids }, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const sendCertificateEmail = async (id, adminKey) => {
  const res = await api.post(`/certificates/${id}/send-email`, {}, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const bulkSendCertificateEmails = async (ids, adminKey) => {
  const res = await api.post('/certificates/bulk-send-email', { ids }, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const updateCertificate = async (id, certData, adminKey) => {
  const res = await api.put(`/certificates/${id}`, certData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const deleteCertificate = async (id, adminKey) => {
  const res = await api.delete(`/certificates/${id}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const getSiteConfig = async (bypassCache = false) => {
  const cacheKey = 'site_config';
  const cached = memoryCache.get(cacheKey);
  if (!bypassCache && cached && Date.now() - cached.timestamp < CLIENT_CACHE_TTL_MS) {
    return cached.data;
  }

  if (!bypassCache && inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  const params = bypassCache ? { _t: Date.now() } : {};
  const reqPromise = api.get('/site-config', { params })
    .then((res) => {
      memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
      return res.data;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  if (!bypassCache) {
    inFlightRequests.set(cacheKey, reqPromise);
  }
  return reqPromise;
};

export const updateSiteConfig = async (configData, adminKey) => {
  const res = await api.put('/site-config', configData, {
    headers: { 'x-admin-key': adminKey }
  });
  memoryCache.delete('site_config');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('codelabs:site-config-updated', { detail: res.data?.data }));
  }
  return res.data;
};

export const uploadShowcaseLogo = async ({ fileData, fileName }, adminKey) => {
  const res = await api.post(
    '/site-config/upload-logo',
    { fileData, fileName },
    { headers: { 'x-admin-key': adminKey } }
  );
  return res.data;
};
