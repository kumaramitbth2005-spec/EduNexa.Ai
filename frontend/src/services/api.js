import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 60000, // 60s to accommodate cloud cold starts (e.g. Render free tier)
});

// Lightweight GET cache & in-flight deduplication for fast repeat navigation
const GET_CACHE_TTL_MS = 20000;
const getCache = new Map();
const inFlightGets = new Map();

const getCacheKey = (url, params) => `${url}?${JSON.stringify(params || {})}`;
const isCacheableGet = (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (method !== 'get') return false;
  if (config.responseType === 'blob') return false;
  const u = config.url || '';
  if (u.includes('/auth/') || u.includes('/download') || u.includes('/notifications')) return false;
  return true;
};

// Warm up backend silently once on app startup
fetch(`${api.defaults.baseURL}/health`).catch(() => {});

// Wrap api.get for instant cache hits & in-flight deduplication
const rawGet = api.get.bind(api);
api.get = (url, config = {}) => {
  if (!isCacheableGet({ ...config, method: 'get', url }) || config.bypassCache) {
    return rawGet(url, config);
  }
  const key = getCacheKey(url, config.params);
  const cached = getCache.get(key);
  if (cached && Date.now() - cached.ts < GET_CACHE_TTL_MS) {
    return Promise.resolve(cached.res);
  }
  if (inFlightGets.has(key)) {
    return inFlightGets.get(key);
  }
  const reqPromise = rawGet(url, config)
    .then((res) => {
      getCache.set(key, { ts: Date.now(), res });
      return res;
    })
    .finally(() => {
      inFlightGets.delete(key);
    });
  inFlightGets.set(key, reqPromise);
  return reqPromise;
};

// Attach token & clear GET cache on any mutation so data stays fresh
api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (method !== 'get') {
    getCache.clear();
  }
  const token = localStorage.getItem('edunexa_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle transient cloud wake-up / network retries + 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const status = error.response?.status;
    const isTransientCloudError =
      !error.response ||
      error.message === 'Network Error' ||
      error.code === 'ECONNABORTED' ||
      [502, 503, 504].includes(status);

    if (config && isTransientCloudError && !config._retryCount) {
      config._retryCount = 1;
      try {
        await fetch(`${api.defaults.baseURL}/health`).catch(() => {});
        await new Promise((r) => setTimeout(r, 2500));
        return api(config);
      } catch {}
    }

    const isAuthRoute =
      config?.url?.includes('/auth/login') ||
      config?.url?.includes('/auth/register');

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem('edunexa_token');
      localStorage.removeItem('edunexa_user');
      if (window.location.pathname !== '/login') {
        window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      }
    }
    return Promise.reject(error);
  }
);

export default api;

