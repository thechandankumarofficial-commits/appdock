import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const devicesTable = pgTable("devices", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status").notNull().default("offline"),
  phoneNumber: text("phone_number").notNull(),
  model: text("model").notNull().default("Android"),
  simSlots: integer("sim_slots").notNull().default(1),
  batteryLevel: integer("battery_level"),
  lastSeen: timestamp("last_seen", { withTimezone: true }),
  smsForwardEnabled: boolean("sms_forward_enabled").notNull().default(false),
  forwardNumber: text("forward_number"),
  ownerId: integer("owner_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDeviceSchema = createInsertSchema(devicesTable).omit({ id: true, createdAt: true });
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devicesTable.$inferSelect;
