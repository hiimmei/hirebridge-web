import axios from 'axios';
import { TOKEN_KEY, USER_KEY } from '@/utils/constants';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Chuẩn hóa lỗi: luôn ném { status, message, errors } */
function normalizeError(err) {
  const status = err.response?.status ?? 0;
  const data = err.response?.data;
  return {
    status,
    message: data?.message || (status === 0 ? 'Không kết nối được máy chủ' : 'Đã có lỗi xảy ra'),
    errors: data?.errors || {},
  };
}

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const e = normalizeError(err);
    if (e.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      if (!window.location.pathname.startsWith('/login') && !err.config?.url?.startsWith('/auth/')) window.location.assign('/login');
    } else if (e.status === 403) {
      window.location.assign('/403');
    }
    return Promise.reject(e);
  }
);

export default client;
