import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, telegramSettingsTable, sessionsTable, usersTable } from "@workspace/db";
import { ConnectTelegramBody } from "@workspace/api-zod";

const router = Router();

async function getUserIdFromRequest(req: any): Promise<number | null> {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7);
  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.token, token));
  return session?.userId ?? null;
}

router.get("/telegram/status", async (req, res): Promise<void> => {
  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    res.json({ linked: false, botUsername: null, chatId: null });
    return;
  }

  const [tg] = await db.select().from(telegramSettingsTable).where(eq(telegramSettingsTable.userId, userId));

  res.json({
    linked: tg?.linked ?? false,
    botUsername: tg?.botUsername ?? null,
    chatId: tg?.chatId ?? null,
  });
});

router.post("/telegram/connect", async (req, res): Promise<void> => {
  const parsed = ConnectTelegramBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = await getUserIdFromRequest(req);
  const targetUserId = userId ?? 1;

  const { token } = parsed.data;

  const existing = await db.select().from(telegramSettingsTable).where(eq(telegramSettingsTable.userId, targetUserId));

  if (existing.length > 0) {
    await db
      .update(telegramSettingsTable)
      .set({ token, linked: true, botUsername: "@AppDockBot" })
      .where(eq(telegramSettingsTable.userId, targetUserId));
  } else {
    await db.insert(telegramSettingsTable).values({
      userId: targetUserId,
      token,
      linked: true,
      botUsername: "@AppDockBot",
    });
  }

  if (userId) {
    await db.update(usersTable).set({ telegramLinked: true }).where(eq(usersTable.id, userId));
  }

  res.json({ linked: true, botUsername: "@AppDockBot", chatId: null });
});

export default router;
