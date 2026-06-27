import { Router } from "express";
import { db } from "@workspace/db";
import { appSettings } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/settings/apk", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, "apk_download_url"));
  const version = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, "apk_version"));

  res.json({
    downloadUrl: rows[0]?.value ?? null,
    version: version[0]?.value ?? "v1.02",
  });
});

router.put("/settings/apk", requireAuth, async (req, res): Promise<void> => {
  const { downloadUrl, version } = req.body as { downloadUrl?: string; version?: string };

  if (downloadUrl !== undefined) {
    await db
      .insert(appSettings)
      .values({ key: "apk_download_url", value: downloadUrl })
      .onConflictDoUpdate({ target: appSettings.key, set: { value: downloadUrl, updatedAt: new Date() } });
  }

  if (version !== undefined) {
    await db
      .insert(appSettings)
      .values({ key: "apk_version", value: version })
      .onConflictDoUpdate({ target: appSettings.key, set: { value: version, updatedAt: new Date() } });
  }

  res.json({ success: true });
});

export default router;
