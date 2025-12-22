import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

/**
 * Smart API Base URL Detection
 * - If VITE_API_BASE_URL is set in .env, use it
 * - If accessing via network IP (not localhost), use the same IP for API
 * - Otherwise, default to localhost:3000
 */
const getApiBaseUrl = (): string => {
  // Priority 1: Use environment variable if set
  const envApiUrl = import.meta.env.VITE_API_BASE_URL;
  if (envApiUrl && envApiUrl !== 'http://localhost:3000') {
    return envApiUrl;
  }

  // Priority 2: Auto-detect network access
  const hostname = window.location.hostname;

  // If accessing via IP address or domain (not localhost), use same host for API
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    // Always use HTTP for API in development (backend doesn't support HTTPS)
    // Even if frontend is accessed via HTTPS (e.g., devtunnels)

    // Handle devtunnels URLs: replace port in hostname (e.g., mq66wn3j-4200 -> mq66wn3j-3000)
    let apiHostname = hostname;
    if (hostname.includes('devtunnels.ms') || hostname.includes('-')) {
      // Replace -XXXX with -3000 (for devtunnels like mq66wn3j-4200.asse.devtunnels.ms)
      apiHostname = hostname.replace(/-\d+\./, '-3000.');
    }

    return `http://${apiHostname}:3000`;
  }

  // Priority 3: Default to localhost
  return 'http://localhost:3000';
};

const API_BASE_URL = getApiBaseUrl();

// Log for debugging (only in development)
if (import.meta.env.DEV) {
  console.log('🔗 API Base URL:', API_BASE_URL);
  console.log('🌐 Current hostname:', window.location.hostname);
}

// Create axios instance
export const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Try to refresh token
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          // TODO: Implement refresh token endpoint
          // const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          // localStorage.setItem('accessToken', response.data.accessToken);
          // return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, logout user
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }

      // No refresh token, redirect to login
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

// API Error handler
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message: string | string[] }>;
    if (axiosError.response?.data?.message) {
      const message = axiosError.response.data.message;
      return Array.isArray(message) ? message.join(', ') : message;
    }
    return axiosError.message || 'An unexpected error occurred';
  }
  return 'An unexpected error occurred';
};
