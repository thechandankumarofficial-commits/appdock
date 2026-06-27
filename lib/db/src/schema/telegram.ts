import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const telegramSettingsTable = pgTable("telegram_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  token: text("token").notNull(),
  botUsername: text("bot_username"),
  chatId: text("chat_id"),
  linked: boolean("linked").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTelegramSettingsSchema = createInsertSchema(telegramSettingsTable).omit({ id: true, createdAt: true });
export type InsertTelegramSettings = z.infer<typeof insertTelegramSettingsSchema>;
export type TelegramSettings = typeof telegramSettingsTable.$inferSelect;
