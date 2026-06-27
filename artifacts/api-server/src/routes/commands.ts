import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, commandLogsTable, devicesTable } from "@workspace/db";
import { RunUssdBody, ListCommandLogsQueryParams } from "@workspace/api-zod";

const router = Router();

router.post("/commands/ussd", async (req, res): Promise<void> => {
  const parsed = RunUssdBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, code } = parsed.data;
  const [log] = await db
    .insert(commandLogsTable)
    .values({ deviceId, type: "RUN_USSD", payload: JSON.stringify({ code }), status: "sent" })
    .returning();

  res.json({ success: true, message: `USSD code ${code} queued`, commandId: log.id });
});

router.get("/commands/logs", async (req, res): Promise<void> => {
  const parsed = ListCommandLogsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, limit = 50 } = parsed.data;

  let logs = await db.select().from(commandLogsTable).orderBy(desc(commandLogsTable.createdAt));

  if (deviceId) {
    logs = logs.filter((l) => l.deviceId === deviceId);
  }

  const paginated = logs.slice(0, limit);

  const devices = await db.select().from(devicesTable);
  const deviceMap = new Map(devices.map((d) => [d.id, d.name]));

  res.json(
    paginated.map((l) => ({
      ...l,
      deviceName: deviceMap.get(l.deviceId) ?? "Unknown",
      createdAt: l.createdAt.toISOString(),
    }))
  );
});

export default router;
