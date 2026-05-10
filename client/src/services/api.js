import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Handle 401 responses (skip for auth routes — login/register return 401 for wrong credentials)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// User
export const updateProfile = (data) => API.put('/users/profile', data);
export const updateNotificationPrefs = (data) => API.put('/users/notifications', data);
export const updateAppearance = (data) => API.put('/users/appearance', data);
export const uploadAvatar = (formData) =>
  API.put('/users/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const deleteAvatar = () => API.delete('/users/avatar');
export const uploadCoverPhoto = (formData) =>
  API.put('/users/cover', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const deleteCoverPhoto = () => API.delete('/users/cover');

// Applications
export const getApplications = (params) => API.get('/applications', { params });
export const getApplication = (id) => API.get(`/applications/${id}`);
export const createApplication = (data) => API.post('/applications', data);
export const updateApplication = (id, data) => API.put(`/applications/${id}`, data);
export const deleteApplication = (id) => API.delete(`/applications/${id}`);
export const getDashboardStats = () => API.get('/applications/stats/dashboard');

// Reminders
export const addReminder = (appId, data) => API.post(`/applications/${appId}/reminders`, data);
export const toggleReminder = (appId, remId) => API.put(`/applications/${appId}/reminders/${remId}`);
export const deleteReminder = (appId, remId) => API.delete(`/applications/${appId}/reminders/${remId}`);

// Documents
export const uploadDocument = (formData) =>
  API.post('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getDocuments = (params) => API.get('/documents', { params });
export const downloadDocument = (id) =>
  API.get(`/documents/${id}/download`, { responseType: 'blob' });
export const deleteDocument = (id) => API.delete(`/documents/${id}`);

// Notifications
export const getNotifications = () => API.get('/notifications');
export const markNotificationRead = (id) => API.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => API.put('/notifications/read-all');
export const deleteNotification = (id) => API.delete(`/notifications/${id}`);

// Admin
export const getAdminStats = () => API.get('/admin/stats');
export const getAdminUsers = (params) => API.get('/admin/users', { params });
export const getAdminReports = (params) => API.get('/admin/reports', { params });

export default API;
