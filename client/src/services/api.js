import axios from 'axios';

const API_BASE = '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Client In-Memory SWR Cache (Stores responses for 60s for 0ms instantaneous tab switching)
const memoryCache = new Map();

// Articles API
export const getArticles = async (page = 1, search = '', limit = 9) => {
  const cacheKey = `articles_p${page}_s${search}_l${limit}`;
  const cached = memoryCache.get(cacheKey);

  // Return cached immediately if fresher than 60 seconds
  if (cached && Date.now() - cached.timestamp < 60000) {
    return cached.data;
  }

  const res = await api.get('/articles', { params: { page, search, limit } });
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};

export const getArticleById = async (id) => {
  const cacheKey = `article_${id}`;
  const cached = memoryCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < 60000) {
    return cached.data;
  }

  const res = await api.get(`/articles/${id}`);
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};

export const verifyAdmin = async (adminKey) => {
  const res = await api.post('/articles/verify-admin', {}, {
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
export const getMembers = async (domain = 'all') => {
  const cacheKey = `members_${domain}`;
  const cached = memoryCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < 120000) {
    return cached.data;
  }

  const res = await api.get('/members', { params: { domain } });
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};

// Events API with cache
export const getEvents = async () => {
  const cacheKey = 'events_all';
  const cached = memoryCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < 120000) {
    return cached.data;
  }

  const res = await api.get('/events');
  memoryCache.set(cacheKey, { data: res.data, timestamp: Date.now() });
  return res.data;
};
