const TOKEN_KEY = "fakecasino_token_v3";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let msg = `API error ${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) msg = body.error;
    } catch {}
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export interface AuthResponse {
  token: string;
  username: string;
  balance: number;
}

export async function apiSignUp(username: string, password: string, balance?: number): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ username, password, ...(balance !== undefined ? { balance } : {}) }),
  });
}

export async function apiLogIn(username: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export interface LeaderboardEntry {
  username: string;
  balance: number;
}

export async function apiGetLeaderboard(): Promise<LeaderboardEntry[]> {
  return apiFetch<LeaderboardEntry[]>("/api/leaderboard");
}

export async function apiGetBalance(): Promise<number> {
  const data = await apiFetch<{ balance: number }>("/api/balance");
  return data.balance;
}

export async function apiSetBalance(balance: number): Promise<number> {
  const data = await apiFetch<{ balance: number }>("/api/balance", {
    method: "PATCH",
    body: JSON.stringify({ balance }),
  });
  return data.balance;
}
