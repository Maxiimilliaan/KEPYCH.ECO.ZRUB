import axios from 'axios';
import { mockApiAdapter } from './mockApiAdapter';
import { STORAGE_KEYS } from './mockDatabase';

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

export function getStoredToken() {
  try {
    return (
      localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) ||
      sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) ||
      null
    );
  } catch {
    return null;
  }
}

export function setStoredSession(token, user, remember = true) {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_USER);

    const targetStorage = remember ? localStorage : sessionStorage;
    targetStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    targetStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(user));
  } catch {
    // ignore restricted storage
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  } catch {
    // ignore restricted storage
  }
}

export function getStoredUser() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEYS.AUTH_USER) ||
      sessionStorage.getItem(STORAGE_KEYS.AUTH_USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  ...(USE_MOCK_API ? { adapter: mockApiAdapter } : {}),
});

// Request interceptor: automatically attach JWT Bearer token & correlation ID
axiosClient.interceptors.request.use(
  config => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['X-Client-App'] = 'KEPYCH-ECO-ZRUB-SPA';
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor: normalize API error messages and handle expired sessions
axiosClient.interceptors.response.use(
  response => response,
  error => {
    const status = error?.response?.status;
    if (status === 401 && error?.config?.url !== '/auth/login') {
      clearStoredSession();
    }
    const friendlyMessage =
      error?.response?.data?.message ||
      error?.message ||
      'Виникла помилка під час звернення до сервера. Спробуйте ще раз.';
    const normalizedError = new Error(friendlyMessage);
    normalizedError.status = status || 500;
    return Promise.reject(normalizedError);
  }
);

export default axiosClient;
