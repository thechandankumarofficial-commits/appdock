import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, packagesTable, userPackagesTable, sessionsTable, usersTable } from "@workspace/db";

const router = Router();

router.get("/packages", async (_req, res): Promise<void> => {
  const pkgs = await db.select().from(packagesTable);
  res.json(pkgs.map((p) => ({ ...p, price: parseFloat(p.price as string) })));
});

router.get("/packages/my", async (req, res): Promise<void> => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = auth.slice(7);

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.token, token));
  if (!session || session.expiresAt < new Date()) {
    res.status(401).json({ error: "Session expired" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [userPkg] = await db
    .select()
    .from(userPackagesTable)
    .where(and(eq(userPackagesTable.userId, user.id), eq(userPackagesTable.active, true)))
    .limit(1);

  if (!userPkg) {
    res.status(404).json({ error: "No active package" });
    return;
  }

  const [pkg] = await db.select().from(packagesTable).where(eq(packagesTable.id, userPkg.packageId));

  res.json({
    id: userPkg.id,
    packageId: userPkg.packageId,
    packageName: pkg?.name ?? "Unknown",
    maxDevices: userPkg.maxDevices,
    expiresAt: userPkg.expiresAt.toISOString(),
    active: userPkg.active,
  });
});

export default router;
