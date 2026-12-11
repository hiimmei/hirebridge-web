import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { USE_MOCK } from '@/mocks/utils';
import * as authApi from '@/api/authApi';
import { TOKEN_KEY, USER_KEY } from '@/utils/constants';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || (token === "mock-token") !== USE_MOCK) { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); return null; }
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const persist = useCallback((raw) => {
    const payload = raw?.data?.data || raw?.data || raw;
    const token = payload?.accessToken || payload?.token;
    const u = payload?.user;

    if (!token || !u?.role) {
      throw { message: "Máy chủ chưa trả về phiên đăng nhập hợp lệ" };
    }

    const normalizedUser = {
      ...u,
      role: u.role.toLowerCase(),
      fullName: u.fullName ?? u.full_name,
    };

    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    return normalizedUser;
  }, []);

  const login = useCallback(async (credentials) => persist(await authApi.login(credentials)), [persist]);
  const register = useCallback(async (payload) => persist(await authApi.register(payload)), [persist]);
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, isAuthenticated: !!user, login, register, logout }), [user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return ctx;
}
