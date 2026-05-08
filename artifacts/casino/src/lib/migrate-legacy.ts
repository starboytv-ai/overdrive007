import { apiSignUp } from "./api";

interface LegacyUser {
  username: string;
  password: string;
}

function getLegacyUsers(): LegacyUser[] {
  try {
    const raw = localStorage.getItem("fakecasino_users_v2");
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((u) => u?.username && u?.password);
  } catch {
    return [];
  }
}

function getLegacyBalance(username: string): number {
  try {
    const raw = localStorage.getItem(`fakecasino_balance_${username}`);
    if (raw !== null && !isNaN(Number(raw))) return Math.max(0, Number(raw));
  } catch {}
  return 100000;
}

/**
 * If the user's credentials exist in the old localStorage store but not yet in
 * the database, create the account with their old balance so they can log in.
 * Returns true if migration succeeded.
 */
export async function tryMigrateLegacyAccount(username: string, password: string): Promise<boolean> {
  const users = getLegacyUsers();
  const match = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );
  if (!match) return false;

  const balance = getLegacyBalance(match.username);

  try {
    await apiSignUp(match.username, password, balance);
    return true;
  } catch (err) {
    // If signup fails (e.g. username taken), it already exists — still a success
    const msg = err instanceof Error ? err.message : "";
    return msg.toLowerCase().includes("taken") || msg.toLowerCase().includes("already");
  }
}
