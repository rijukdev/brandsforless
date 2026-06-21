import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import * as authApi from '@/api/auth';
import { tokenStorage } from '@/lib/token-storage';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    tokenStorage.getUser().then((stored) => {
      if (stored) setUser(JSON.parse(stored));
      setIsLoading(false);
    });
  }, []);

  async function persist(token: string, user: User) {
    await tokenStorage.save(token, JSON.stringify(user));
    setUser(user);
  }

  async function login(email: string, password: string) {
    const { accessToken, user } = await authApi.login(email, password);
    await persist(accessToken, user);
  }

  async function register(name: string, email: string, password: string) {
    const { accessToken, user } = await authApi.register(name, email, password);
    await persist(accessToken, user);
  }

  async function logout() {
    await tokenStorage.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
