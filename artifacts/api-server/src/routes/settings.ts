import { Router } from "express";
import { db } from "@workspace/db";
import { appSettings } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

async function getSetting(key: string): Promise<string | null> {
  const [row] = await db.select().from(appSettings).where(eq(appSettings.key, key));
  return row?.value ?? null;
}

async function setSetting(key: string, value: string) {
  await db
    .insert(appSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: appSettings.key, set: { value, updatedAt: new Date() } });
}

/* ─── APK ─── */
router.get("/settings/apk", requireAuth, async (_req, res): Promise<void> => {
  res.json({
    downloadUrl: await getSetting("apk_download_url"),
    version: (await getSetting("apk_version")) ?? "v1.02",
  });
});

router.put("/settings/apk", requireAuth, async (req, res): Promise<void> => {
  const { downloadUrl, version } = req.body as { downloadUrl?: string; version?: string };
  if (downloadUrl !== undefined) await setSetting("apk_download_url", downloadUrl);
  if (version !== undefined) await setSetting("apk_version", version);
  res.json({ success: true });
});

/* ─── MARQUEE ─── */
router.get("/settings/marquee", async (_req, res): Promise<void> => {
  res.json({
    enabled:  (await getSetting("marquee_enabled"))  === "true",
    text:     (await getSetting("marquee_text"))     ?? "APK सही हो गया है अब आप सभी अच्छे से काम कर सकते हैं | The problem is solved, now you can work fine.",
    color:    (await getSetting("marquee_color"))    ?? "#dc2626",
    bgColor:  (await getSetting("marquee_bg_color")) ?? "#fef2f2",
    speed:    (await getSetting("marquee_speed"))    ?? "25s",
  });
});

router.put("/settings/marquee", requireAuth, async (req, res): Promise<void> => {
  const body = req.body as { enabled?: boolean; text?: string; color?: string; bgColor?: string; speed?: string };
  if (body.enabled  !== undefined) await setSetting("marquee_enabled",  String(body.enabled));
  if (body.text     !== undefined) await setSetting("marquee_text",     body.text);
  if (body.color    !== undefined) await setSetting("marquee_color",    body.color);
  if (body.bgColor  !== undefined) await setSetting("marquee_bg_color", body.bgColor);
  if (body.speed    !== undefined) await setSetting("marquee_speed",    body.speed);
  res.json({ success: true });
});

export default router;
