import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, packagesTable, userPackagesTable } from "@workspace/db";

const router = Router();

router.get("/packages", async (_req, res): Promise<void> => {
  const pkgs = await db.select().from(packagesTable);
  res.json(pkgs.map((p) => ({ ...p, price: parseFloat(p.price as string) })));
});

router.get("/packages/my", async (req, res): Promise<void> => {
  const [userPkg] = await db
    .select()
    .from(userPackagesTable)
    .where(eq(userPackagesTable.active, true))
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
