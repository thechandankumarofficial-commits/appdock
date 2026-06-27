import { Router } from "express";
import { desc, gte } from "drizzle-orm";
import { db, devicesTable, smsMessagesTable, commandLogsTable } from "@workspace/db";

const router = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const devices = await db.select().from(devicesTable);
  const totalDevices = devices.length;
  const onlineDevices = devices.filter((d) => d.status === "online").length;
  const offlineDevices = devices.filter((d) => d.status === "offline").length;

  const allSms = await db.select().from(smsMessagesTable);
  const totalSms = allSms.length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todaySms = allSms.filter((s) => s.timestamp >= today).length;

  const allCommands = await db.select().from(commandLogsTable);
  const pendingCommands = allCommands.filter((c) => c.status === "pending" || c.status === "sent").length;

  const recentActivity = allCommands
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 10)
    .map((c, i) => ({
      id: c.id,
      type: c.type,
      description: `Command ${c.type} on device #${c.deviceId} — ${c.status}`,
      timestamp: c.createdAt.toISOString(),
    }));

  res.json({
    totalDevices,
    onlineDevices,
    offlineDevices,
    totalSms,
    todaySms,
    pendingCommands,
    recentActivity,
  });
});

export default router;
