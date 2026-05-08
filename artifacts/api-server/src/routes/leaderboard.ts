import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/leaderboard", async (_req, res): Promise<void> => {
  const users = await db
    .select({ username: usersTable.username, balance: usersTable.balance })
    .from(usersTable)
    .orderBy(desc(usersTable.balance))
    .limit(100);

  res.json(users);
});

export default router;
