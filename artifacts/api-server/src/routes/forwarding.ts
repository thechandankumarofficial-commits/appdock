import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, forwardingRulesTable, commandLogsTable, devicesTable } from "@workspace/db";
import { SetForwardingBody, CancelForwardingBody, ToggleSmsForwardingBody } from "@workspace/api-zod";

const router = Router();

router.get("/forwarding", async (_req, res): Promise<void> => {
  const rules = await db.select().from(forwardingRulesTable).orderBy(desc(forwardingRulesTable.createdAt));
  const devices = await db.select().from(devicesTable);
  const deviceMap = new Map(devices.map((d) => [d.id, d.name]));

  res.json(
    rules.map((r) => ({
      ...r,
      deviceName: deviceMap.get(r.deviceId) ?? "Unknown",
      createdAt: r.createdAt.toISOString(),
    }))
  );
});

router.post("/forwarding/set", async (req, res): Promise<void> => {
  const parsed = SetForwardingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, toNumber } = parsed.data;

  await db.insert(forwardingRulesTable).values({ deviceId, toNumber, active: true });

  const [log] = await db
    .insert(commandLogsTable)
    .values({ deviceId, type: "SET_FORWARD", payload: JSON.stringify({ toNumber }), status: "sent" })
    .returning();

  res.json({ success: true, message: "Call forwarding set successfully", commandId: log.id });
});

router.post("/forwarding/cancel", async (req, res): Promise<void> => {
  const parsed = CancelForwardingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId } = parsed.data;

  await db
    .update(forwardingRulesTable)
    .set({ active: false })
    .where(eq(forwardingRulesTable.deviceId, deviceId));

  const [log] = await db
    .insert(commandLogsTable)
    .values({ deviceId, type: "CANCEL_FORWARD", status: "sent" })
    .returning();

  res.json({ success: true, message: "Call forwarding cancelled", commandId: log.id });
});

router.post("/forwarding/sms-toggle", async (req, res): Promise<void> => {
  const parsed = ToggleSmsForwardingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, enabled, forwardTo } = parsed.data;

  await db
    .update(devicesTable)
    .set({ smsForwardEnabled: enabled, forwardNumber: forwardTo ?? null })
    .where(eq(devicesTable.id, deviceId));

  const [log] = await db
    .insert(commandLogsTable)
    .values({ deviceId, type: "SMS_FWD_TOGGLE", payload: JSON.stringify({ enabled, forwardTo }), status: "sent" })
    .returning();

  res.json({ success: true, message: `SMS forwarding ${enabled ? "enabled" : "disabled"}`, commandId: log.id });
});

export default router;
