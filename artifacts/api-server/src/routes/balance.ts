import { Router, type IRouter } from "express";
import { db, usersTable, sessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function resolveSession(authHeader: string | undefined): Promise<string | null> {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.token, token)).limit(1);
  return session?.username ?? null;
}

router.get("/balance", async (req, res): Promise<void> => {
  const username = await resolveSession(req.headers.authorization);
  if (!username) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const [user] = await db.select({ balance: usersTable.balance }).from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({ balance: user.balance });
});

router.patch("/balance", async (req, res): Promise<void> => {
  const username = await resolveSession(req.headers.authorization);
  if (!username) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const { balance } = req.body ?? {};
  if (typeof balance !== "number" || !isFinite(balance)) {
    res.status(400).json({ error: "balance must be a finite number" });
    return;
  }

  const [user] = await db
    .update(usersTable)
    .set({ balance, updatedAt: new Date() })
    .where(eq(usersTable.username, username))
    .returning({ balance: usersTable.balance });

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({ balance: user.balance });
});

export default router;
