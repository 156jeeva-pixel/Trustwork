import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('tw_token');
    if (token) {
      authAPI.getMe()
        .then(d => setUser(d.data))
        .catch(() => localStorage.removeItem('tw_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const d = await authAPI.login(email, password);
    localStorage.setItem('tw_token', d.token);
    setUser(d.user);
    return d.user;
  };

  const register = async (name, email, password, role) => {
    const d = await authAPI.register(name, email, password, role);
    localStorage.setItem('tw_token', d.token);
    setUser(d.user);
    return d.user;
  };

  const logout = () => {
    localStorage.removeItem('tw_token');
    setUser(null);
  };

  const refreshUser = async () => {
    const d = await authAPI.getMe();
    setUser(d.data);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
