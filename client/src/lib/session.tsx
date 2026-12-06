import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';
import type { UserProfile } from '../types';

// Prototype 2 has no real authentication: the chosen profile id is kept in localStorage.
const KEY = 'sea.currentUserId';

interface Session {
  userId: string | null;
  user: UserProfile | null;
  loading: boolean;
  signIn: (userId: string) => void;
  signOut: () => void;
  refresh: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(() => localStorage.getItem(KEY));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(!!userId);

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      setUser(await api.user(userId));
    } catch {
      localStorage.removeItem(KEY);
      setUserId(null);
      setUser(null);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [userId, refresh]);

  const signIn = (id: string) => {
    localStorage.setItem(KEY, id);
    setUserId(id);
  };
  const signOut = () => {
    localStorage.removeItem(KEY);
    setUserId(null);
  };

  return (
    <SessionContext.Provider value={{ userId, user, loading, signIn, signOut, refresh }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

// For pages behind the Welcome screen, where a profile is guaranteed.
export function useUserId(): string {
  const { userId } = useSession();
  if (!userId) throw new Error('No current user');
  return userId;
}
