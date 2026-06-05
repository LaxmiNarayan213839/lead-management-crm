import * as React from 'react';

export interface User {
  name: string;
  email: string;
}

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'leadflow-user';

// Demo credentials — this is a front-end auth stub (no auth endpoint was requested).
export const DEMO_CREDENTIALS = { email: 'admin@leadflow.io', password: 'password123' };

function loadUser(): User | null {
  const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(loadUser);

  const login = React.useCallback(
    async (email: string, password: string, remember: boolean) => {
      // Simulate a network round-trip.
      await new Promise((r) => setTimeout(r, 500));
      const ok =
        email.trim().toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password;
      if (!ok) {
        throw new Error('Invalid email or password. Try the demo credentials below.');
      }
      const nextUser: User = { name: 'Alex Morgan', email: DEMO_CREDENTIALS.email };
      const store = remember ? localStorage : sessionStorage;
      store.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
    },
    [],
  );

  const logout = React.useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
