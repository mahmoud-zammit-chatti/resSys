import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../api/api';
import { jwtDecode } from '../utils/jwt';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('evcharge_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [tokens, setTokens] = useState(() => {
    const saved = localStorage.getItem('evcharge_tokens');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const isAuthenticated = !!tokens?.accessToken;
  const isActive = user?.status === 'ACTIVE';
  const isAdmin = user?.role === 'ADMIN';
  const needsPhoneVerification = isAuthenticated && !isActive;

  useEffect(() => {
    if (user) localStorage.setItem('evcharge_user', JSON.stringify(user));
    else localStorage.removeItem('evcharge_user');
  }, [user]);

  useEffect(() => {
    if (tokens) localStorage.setItem('evcharge_tokens', JSON.stringify(tokens));
    else localStorage.removeItem('evcharge_tokens');
  }, [tokens]);

  const register = useCallback(async (data) => {
    setLoading(true);
    try {
      const result = await api.register(data);
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (data) => {
    setLoading(true);
    try {
      const result = await api.login(data);
      // Immediately set tokens so api.getMe() can use them
      const accessToken = result.accessToken || result.access_token || result.token;
      const refreshToken = result.refreshToken || result.refresh_token;

      localStorage.setItem('evcharge_tokens', JSON.stringify({
        accessToken,
        refreshToken
      }));
      setTokens({ accessToken, refreshToken });
      
      const decoded = jwtDecode(accessToken) || {};
      const claimsRole = decoded.role || decoded.roles || 'USER';
      
      let finalStatus = 'INACTIVE';
      try {
        await api.getMe();
        finalStatus = 'ACTIVE';
      } catch (err) {
        if (err.status !== 403) {
          // If it's not 403, assume active and let other requests fail naturally
          finalStatus = 'ACTIVE';
        }
      }

      setUser({ 
        email: data.email, 
        role: claimsRole, 
        status: finalStatus, 
        fullName: '' 
      });
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch (e) {
      // ignore logout errors
    }
    setUser(null);
    setTokens(null);
    localStorage.removeItem('evcharge_user');
    localStorage.removeItem('evcharge_tokens');
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const result = await api.refresh();
      setTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken });
      return result;
    } catch (e) {
      setUser(null);
      setTokens(null);
      throw e;
    }
  }, []);

  const completePhoneVerification = useCallback(() => {
    setUser(prev => prev ? { ...prev, status: 'ACTIVE' } : prev);
  }, []);

  const value = {
    user,
    tokens,
    loading,
    isAuthenticated,
    isActive,
    isAdmin,
    needsPhoneVerification,
    register,
    login,
    logout,
    refreshToken,
    completePhoneVerification,
    setUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
