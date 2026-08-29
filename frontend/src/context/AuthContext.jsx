import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getToken, getUser, setToken, setUser, clearAuth } from '../utils/tokenUtils';
import { authService } from '../services/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUserState]     = useState(() => getUser());
  const [token, setTokenState]   = useState(() => getToken());
  const [loading, setLoading]    = useState(false);
  const [initialized, setInit]   = useState(false);

  // On mount: verify token is still valid by calling /api/auth/me
  useEffect(() => {
    const verify = async () => {
      if (getToken()) {
        try {
          const res = await authService.me();
          setUserState(res.data);
          setUser(res.data);
        } catch {
          clearAuth();
          setUserState(null);
          setTokenState(null);
        }
      }
      setInit(true);
    };
    verify();
  }, []);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const res = await authService.login(credentials);
      const { token: tok, user: usr } = res.data;
      setToken(tok);
      setUser(usr);
      setTokenState(tok);
      setUserState(usr);
      return { success: true, user: usr };
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.message === 'Network Error'
          ? 'Unable to reach backend server. Please check the API configuration.'
          : 'Invalid email or password');
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (data) => {
    setLoading(true);
    try {
      const res = await authService.register(data);
      const { token: tok, user: usr } = res.data;
      setToken(tok);
      setUser(usr);
      setTokenState(tok);
      setUserState(usr);
      return { success: true, user: usr };
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.message === 'Network Error'
          ? 'Unable to reach backend server. Please check the API configuration.'
          : 'Registration failed');
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setTokenState(null);
    setUserState(null);
    window.location.href = '/login';
  }, []);

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{ user, token, loading, initialized, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
