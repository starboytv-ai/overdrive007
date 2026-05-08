import { Router, type IRouter } from "express";
import { db, usersTable, sessionsTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import crypto from "crypto";

const router: IRouter = Router();

async function findUserByUsername(username: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(sql`LOWER(${usersTable.username}) = LOWER(${username})`)
    .limit(1);
  return user ?? null;
}

router.post("/auth/signup", async (req, res): Promise<void> => {
  const { username, password, balance } = req.body ?? {};
  if (!username || !password) {
    res.status(400).json({ error: "username and password are required" });
    return;
  }
  if (typeof username !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "username and password must be strings" });
    return;
  }

  const existing = await findUserByUsername(username);
  if (existing) {
    res.status(409).json({ error: "Username already taken" });
    return;
  }

  const startingBalance = typeof balance === "number" && isFinite(balance) && balance >= 0 ? Math.round(balance) : 100000;

  const [user] = await db
    .insert(usersTable)
    .values({ username, password, balance: startingBalance })
    .returning();

  const token = crypto.randomUUID();
  await db.insert(sessionsTable).values({ token, username: user.username });

  res.status(201).json({ token, username: user.username, balance: user.balance });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    res.status(400).json({ error: "username and password are required" });
    return;
  }

  const user = await findUserByUsername(username);
  if (!user || user.password !== password) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }

  const token = crypto.randomUUID();
  await db.insert(sessionsTable).values({ token, username: user.username });

  res.json({ token, username: user.username, balance: user.balance });
});

export default router;
