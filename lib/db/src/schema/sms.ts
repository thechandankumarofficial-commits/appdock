import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const smsMessagesTable = pgTable("sms_messages", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").notNull(),
  direction: text("direction").notNull().default("inbound"),
  sender: text("sender").notNull(),
  recipient: text("recipient").notNull(),
  body: text("body").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSmsSchema = createInsertSchema(smsMessagesTable).omit({ id: true });
export type InsertSms = z.infer<typeof insertSmsSchema>;
export type SmsMessage = typeof smsMessagesTable.$inferSelect;
