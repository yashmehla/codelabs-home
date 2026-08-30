import axios from 'axios';

const API_BASE = '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Articles API
export const getArticles = async (page = 1, search = '', limit = 9) => {
  const res = await api.get('/articles', { params: { page, search, limit } });
  return res.data;
};

export const getArticleById = async (id) => {
  const res = await api.get(`/articles/${id}`);
  return res.data;
};

export const createArticle = async (articleData, adminKey) => {
  const res = await api.post('/articles', articleData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const updateArticle = async (id, articleData, adminKey) => {
  const res = await api.put(`/articles/${id}`, articleData, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

export const deleteArticle = async (id, adminKey) => {
  const res = await api.delete(`/articles/${id}`, {
    headers: { 'x-admin-key': adminKey }
  });
  return res.data;
};

// Members API
export const getMembers = async (domain = 'all') => {
  const res = await api.get('/members', { params: { domain } });
  return res.data;
};

// Events API
export const getEvents = async () => {
  const res = await api.get('/events');
  return res.data;
};
