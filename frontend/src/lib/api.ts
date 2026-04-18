import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Injeta token em todas as requisições
api.interceptors.request.use((config) => {
  const token = Cookies.get('dg_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redireciona para login se 401
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('dg_token');
      Cookies.remove('dg_user');
      if (typeof window !== 'undefined') window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  },
);

// ============================================================
// AUTH
// ============================================================
export const authApi = {
  login: (email: string, senha: string) =>
    api.post('/auth/login', { email, senha }).then((r) => r.data),
  register: (data: {
    nome: string;
    email: string;
    senha: string;
    escritorioNome: string;
    escritorioSlug: string;
  }) => api.post('/auth/register', data).then((r) => r.data),
};

// ============================================================
// TASKS
// ============================================================
export const tasksApi = {
  getAll: (filters?: Record<string, string>) =>
    api.get('/tasks', { params: filters }).then((r) => r.data),
  getOne: (id: string) => api.get(`/tasks/${id}`).then((r) => r.data),
  create: (data: any) => api.post('/tasks', data).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/tasks/${id}`, data).then((r) => r.data),
  conclude: (id: string) => api.patch(`/tasks/${id}/conclude`).then((r) => r.data),
  delete: (id: string) => api.delete(`/tasks/${id}`).then((r) => r.data),
  getExpiring: (dias?: number) =>
    api.get('/tasks/expiring', { params: { dias } }).then((r) => r.data),
  getOverdue: () => api.get('/tasks/overdue').then((r) => r.data),
};

// ============================================================
// COMPANIES
// ============================================================
export const companiesApi = {
  getAll: (search?: string) =>
    api.get('/companies', { params: { search } }).then((r) => r.data),
  getOne: (id: string) => api.get(`/companies/${id}`).then((r) => r.data),
  create: (data: any) => api.post('/companies', data).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/companies/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/companies/${id}`).then((r) => r.data),
};

// ============================================================
// USERS
// ============================================================
export const usersApi = {
  getAll: () => api.get('/users').then((r) => r.data),
  getMe: () => api.get('/users/me').then((r) => r.data),
  create: (data: any) => api.post('/users', data).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/users/${id}`).then((r) => r.data),
};

// ============================================================
// TASK TYPES
// ============================================================
export const taskTypesApi = {
  getAll: () => api.get('/task-types').then((r) => r.data),
  create: (data: any) => api.post('/task-types', data).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/task-types/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/task-types/${id}`).then((r) => r.data),
};

// ============================================================
// DASHBOARD
// ============================================================
export const dashboardApi = {
  get: () => api.get('/dashboard').then((r) => r.data),
  getAdmin: () => api.get('/dashboard/admin').then((r) => r.data),
  getMe: () => api.get('/dashboard/me').then((r) => r.data),
};

// ============================================================
// SCORES
// ============================================================
export const scoresApi = {
  getRanking: () => api.get('/scores/ranking').then((r) => r.data),
  getMyScore: () => api.get('/scores/me').then((r) => r.data),
  getMyHistory: () => api.get('/scores/me/history').then((r) => r.data),
};

// ============================================================
// ALERTS
// ============================================================
export const alertsApi = {
  getSummary: () => api.get('/alerts/summary').then((r) => r.data),
};
