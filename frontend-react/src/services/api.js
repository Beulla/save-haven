import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'https://save-haven.onrender.com/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const learningAPI = {
  getAll: (params) => api.get('/learning', { params }),
  create: (data) => api.post('/learning', data),
  getById: (id) => api.get(`/learning/${id}`),
};

export const reportsAPI = {
  create: (data) => api.post('/reports', data),
  getAll: () => api.get('/reports'),
  update: (id, data) => api.patch(`/reports/${id}`, data),
};

export const messagesAPI = {
  create: (data) => api.post('/messages', data),
  getAll: () => api.get('/messages'),
};

export const progressAPI = {
  getMyProgress: () => api.get('/progress/me'),
  getAll: () => api.get('/progress'),
  create: (data) => api.post('/progress', data),
};

export const usersAPI = {
  trustedAdults: () => api.get('/users/trusted'),
};

export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
