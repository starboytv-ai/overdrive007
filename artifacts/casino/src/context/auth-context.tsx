import React, { createContext, useContext, useState, useCallback } from "react";

const USERS_KEY = "fakecasino_users_v2";
const SESSION_KEY = "fakecasino_session_v2";

export interface User {
  username: string;
  password: string;
  createdAt: string;
}

export interface Session {
  username: string;
}

function getUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  session: Session | null;
  signUp: (username: string, password: string) => string | null;
  logIn: (username: string, password: string) => string | null;
  logOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => getSession());

  const signUp = useCallback((username: string, password: string): string | null => {
    const users = getUsers();
    const lower = username.toLowerCase();
    if (users.some((u) => u.username.toLowerCase() === lower)) {
      return "This username is already taken.";
    }
    const newUser: User = { username, password, createdAt: new Date().toISOString() };
    saveUsers([...users, newUser]);
    const newSession: Session = { username };
    localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);
    return null;
  }, []);

  const logIn = useCallback((username: string, password: string): string | null => {
    const users = getUsers();
    const lower = username.toLowerCase();
    const user = users.find(
      (u) => u.username.toLowerCase() === lower && u.password === password
    );
    if (!user) return "Invalid username or password.";
    const newSession: Session = { username: user.username };
    localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);
    return null;
  }, []);

  const logOut = useCallback(() => {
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
