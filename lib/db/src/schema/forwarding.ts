import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const forwardingRulesTable = pgTable("forwarding_rules", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").notNull(),
  toNumber: text("to_number").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertForwardingRuleSchema = createInsertSchema(forwardingRulesTable).omit({ id: true, createdAt: true });
export type InsertForwardingRule = z.infer<typeof insertForwardingRuleSchema>;
export type ForwardingRule = typeof forwardingRulesTable.$inferSelect;
