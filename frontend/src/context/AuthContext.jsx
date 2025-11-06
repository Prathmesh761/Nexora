import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'mock-ecom-auth';
const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    const t = localStorage.getItem(AUTH_TOKEN_KEY);
    const u = localStorage.getItem(AUTH_USER_KEY);
    setIsAuthenticated(stored === 'true' && !!t);
    setToken(t || null);
    setUser(u ? JSON.parse(u) : null);
  }, []);

  useEffect(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, isAuthenticated ? 'true' : 'false');
    if (!isAuthenticated) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      setToken(null);
      setUser(null);
    }
  }, [isAuthenticated]);

  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const json = await res.json().catch(() => ({}));
    if (res.status !== 200 || json?.success !== true) {
      throw new Error(json?.message || 'Invalid credentials');
    }
    const t = json.data?.token;
    const u = json.data?.user;
    if (!t || !u) throw new Error('Invalid response');
    localStorage.setItem(AUTH_TOKEN_KEY, t);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(u));
    setToken(t);
    setUser(u);
    setIsAuthenticated(true);
  };

  const signup = async (name, email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    let json = {};
    try { json = await res.json(); } catch (_) {}
    if (res.status !== 201 || json?.success !== true) {
      const generic = !res.ok && !json?.message ? 'Failed to connect to server' : 'Signup failed';
      throw new Error(json?.message || generic);
    }
    const t = json.data?.token;
    const u = json.data?.user;
    if (!t || !u) throw new Error('Invalid response');
    localStorage.setItem(AUTH_TOKEN_KEY, t);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(u));
    setToken(t);
    setUser(u);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, token, user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

