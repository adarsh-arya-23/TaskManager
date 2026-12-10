import axios from 'axios';

const isProduction = import.meta.env.MODE === 'production';
const configuredBaseUrl = import.meta.env.VITE_API_URL?.trim();

export const API_BASE_URL =
    configuredBaseUrl ||
    (isProduction
        ? 'https://taskmanager-mxeg.onrender.com/api'
        : 'http://localhost:5000/api');

export const AUTH_EXPIRED_EVENT = 'hf:auth-expired';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 35000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 errors without wiping out login/signup error feedback
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const requestUrl = String(error.config?.url || '');
        const isAuthAttempt =
            requestUrl.includes('/auth/login') ||
            requestUrl.includes('/auth/signup') ||
            requestUrl.includes('/auth/google');

        if (status === 401 && !isAuthAttempt) {
            const hadToken = Boolean(localStorage.getItem('token'));
            localStorage.removeItem('token');
            if (hadToken) {
                window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
            }
        }
        return Promise.reject(error);
    }
);

export default api;
