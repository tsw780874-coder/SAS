'use client';

/**
 * AuthProvider — RBAC context for the entire frontend.
 *
 * Provides:
 *   - user: current user info (null if not logged in)
 *   - token: JWT access token
 *   - login(username, password): authenticate against backend
 *   - logout(): clear session
 *   - isAdmin / isAuthenticated: boolean shortcuts
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface User {
  user_id: string;
  username: string;
  role: 'admin' | 'user';
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  register: (username: string, password: string, email?: string) => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  token: null,
  isAuthenticated: false,
  isAdmin: false,
  isLoading: true,
  login: async () => {},
  logout: () => {},
  register: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('sas_token');
      const savedUser = localStorage.getItem('sas_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch {
      // Corrupted storage — clear
      localStorage.removeItem('sas_token');
      localStorage.removeItem('sas_user');
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail?.reason || 'Login failed');
    }

    const data = await res.json();
    const userInfo: User = {
      user_id: data.user_id,
      username: data.username,
      role: data.role,
      email: '',
    };

    setToken(data.access_token);
    setUser(userInfo);
    localStorage.setItem('sas_token', data.access_token);
    localStorage.setItem('sas_user', JSON.stringify(userInfo));
  }, []);

  const register = useCallback(async (username: string, password: string, email?: string) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, email: email || '' }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Registration failed');
    }

    const data = await res.json();
    const userInfo: User = {
      user_id: data.user_id,
      username: data.username,
      role: data.role,
      email: email || '',
    };

    setToken(data.access_token);
    setUser(userInfo);
    localStorage.setItem('sas_token', data.access_token);
    localStorage.setItem('sas_user', JSON.stringify(userInfo));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('sas_token');
    localStorage.removeItem('sas_user');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isAdmin: user?.role === 'admin',
        isLoading,
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
