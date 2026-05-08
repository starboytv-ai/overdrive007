import { useState, useCallback } from "react";

const USERS_KEY = "fakecasino_users";
const SESSION_KEY = "fakecasino_session";

export interface User {
  username: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface Session {
  username: string;
  email: string;
}

function getUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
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

export function useAuth() {
  const [session, setSession] = useState<Session | null>(() => getSession());

  const signUp = useCallback(
    (username: string, email: string, password: string): string | null => {
      const users = getUsers();
      const emailLower = email.toLowerCase();
      const usernameLower = username.toLowerCase();

      if (users.some((u) => u.email.toLowerCase() === emailLower)) {
        return "An account with this email already exists.";
      }
      if (users.some((u) => u.username.toLowerCase() === usernameLower)) {
        return "This username is already taken.";
      }

      const newUser: User = {
        username,
        email,
        password,
        createdAt: new Date().toISOString(),
      };

      saveUsers([...users, newUser]);

      const newSession: Session = { username, email };
      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      setSession(newSession);
      return null;
    },
    []
  );

  const logIn = useCallback(
    (emailOrUsername: string, password: string): string | null => {
      const users = getUsers();
      const lower = emailOrUsername.toLowerCase();
      const user = users.find(
        (u) =>
          (u.email.toLowerCase() === lower ||
            u.username.toLowerCase() === lower) &&
          u.password === password
      );
      if (!user) {
        return "Invalid username/email or password.";
      }
      const newSession: Session = { username: user.username, email: user.email };
      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      setSession(newSession);
      return null;
    },
    []
  );

  const logOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  return { session, signUp, logIn, logOut };
}
