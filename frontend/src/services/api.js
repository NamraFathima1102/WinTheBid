import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'winthebid_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getApiBaseUrl() {
  return api.defaults.baseURL;
}

export function getBackendOrigin() {
  return getApiBaseUrl().replace(/\/api\/?$/, '');
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  return `${getBackendOrigin()}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) return data.message;
  if (Array.isArray(data?.errors) && data.errors.length) {
    return data.errors.map((e) => e.defaultMessage || e.message).join(', ');
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Cannot reach the Spring Boot server on http://localhost:8080. Make sure the backend is running.';
  }
  return fallback;
}
