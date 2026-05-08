import React, { createContext, useContext, useState, useCallback } from "react";
import { apiSignUp, apiLogIn, setToken, clearToken, getToken } from "@/lib/api";
import { tryMigrateLegacyAccount } from "@/lib/migrate-legacy";

const SESSION_KEY = "fakecasino_session_v3";

export interface Session {
  username: string;
  initialBalance: number;
}

function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.username || !getToken()) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  session: Session | null;
  signUp: (username: string, password: string) => Promise<string | null>;
  logIn: (username: string, password: string) => Promise<string | null>;
  logOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => getSession());

  const signUp = useCallback(async (username: string, password: string): Promise<string | null> => {
    try {
      const res = await apiSignUp(username, password);
      setToken(res.token);
      const newSession: Session = { username: res.username, initialBalance: res.balance };
      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      setSession(newSession);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "Sign-up failed";
    }
  }, []);

  const logIn = useCallback(async (username: string, password: string): Promise<string | null> => {
    try {
      const res = await apiLogIn(username, password);
      setToken(res.token);
      const newSession: Session = { username: res.username, initialBalance: res.balance };
      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      setSession(newSession);
      return null;
    } catch (err) {
      // Login failed — check if they have an old localStorage account and migrate it
      const migrated = await tryMigrateLegacyAccount(username, password);
      if (migrated) {
        try {
          const res = await apiLogIn(username, password);
          setToken(res.token);
          const newSession: Session = { username: res.username, initialBalance: res.balance };
          localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
          setSession(newSession);
          return null;
        } catch {
          // fall through to original error
        }
      }
      return err instanceof Error ? err.message : "Login failed";
    }
  }, []);

  const logOut = useCallback(() => {
    clearToken();
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider value={{ session, signUp, logIn, logOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
