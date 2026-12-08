import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api('/auth/me');
      setUser(data.user);
    } catch (error) {
      if (error.status !== 401) throw error;
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().catch((error) => console.error('Could not restore sign-in:', error))
      .finally(() => setLoading(false));
  }, [refreshUser]);

  const signIn = useCallback(async (credentials) => {
    const data = await api('/auth/login', { method: 'POST', body: credentials });
    setUser(data.user);
  }, []);
  const register = useCallback(async (details) => {
    const data = await api('/auth/register', { method: 'POST', body: details });
    setUser(data.user);
  }, []);
  const signOut = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user, loading, signIn, register, signOut, refreshUser,
  }), [user, loading, signIn, register, signOut, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
