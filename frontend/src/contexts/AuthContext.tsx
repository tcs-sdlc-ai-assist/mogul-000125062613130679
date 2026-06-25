import React, { createContext, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin, register as apiRegister } from '../api/auth';
import type { User } from '../types';

// ── Context shape ──────────────────────────────────────────
export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (handle: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

// ── Helpers ────────────────────────────────────────────────

/** Decode a JWT payload without verifying the signature (client-side only). */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Extract a User from a JWT payload. */
function userFromPayload(payload: Record<string, unknown>): User | null {
  const id = payload.sub ?? payload.id;
  const handle = payload.handle ?? payload.username ?? '';
  const email = payload.email ?? '';

  if (id == null) return null;

  return {
    id: typeof id === 'number' ? id : Number(id),
    handle: String(handle),
    email: String(email),
  };
}

// ── Provider ───────────────────────────────────────────────
interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // On mount: restore session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('authToken');
    if (stored) {
      const payload = decodeJwtPayload(stored);
      if (payload) {
        const restored = userFromPayload(payload);
        if (restored) {
          setToken(stored);
          setUser(restored);
        } else {
          localStorage.removeItem('authToken');
        }
      } else {
        localStorage.removeItem('authToken');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await apiLogin(email, password);
      localStorage.setItem('authToken', response.token);
      setToken(response.token);
      setUser(response.user);
    },
    [],
  );

  const register = useCallback(
    async (handle: string, email: string, password: string) => {
      const response = await apiRegister(handle, email, password);
      localStorage.setItem('authToken', response.token);
      setToken(response.token);
      setUser(response.user);
    },
    [],
  );

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    setToken(null);
    setUser(null);
    navigate('/');
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
