import { Router } from "express";
import { eq, ilike, desc, sql } from "drizzle-orm";
import { db, smsMessagesTable, commandLogsTable, devicesTable } from "@workspace/db";
import { ListSmsQueryParams, SendSmsBody, BroadcastSmsBody, FetchSmsBody } from "@workspace/api-zod";

const router = Router();

router.get("/sms", async (req, res): Promise<void> => {
  const parsed = ListSmsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, search, limit = 50, offset = 0 } = parsed.data;

  let allSms = await db.select().from(smsMessagesTable).orderBy(desc(smsMessagesTable.timestamp));

  if (deviceId) {
    allSms = allSms.filter((s) => s.deviceId === deviceId);
  }

  if (search) {
    const q = search.toLowerCase();
    allSms = allSms.filter(
      (s) =>
        s.body.toLowerCase().includes(q) ||
        s.sender.toLowerCase().includes(q) ||
        s.recipient.toLowerCase().includes(q)
    );
  }

  const total = allSms.length;
  const paginated = allSms.slice(offset, offset + limit);

  const devices = await db.select().from(devicesTable);
  const deviceMap = new Map(devices.map((d) => [d.id, d.name]));

  res.json({
    messages: paginated.map((s) => ({
      ...s,
      deviceName: deviceMap.get(s.deviceId) ?? "Unknown",
      timestamp: s.timestamp.toISOString(),
    })),
    total,
  });
});

router.post("/sms/send", async (req, res): Promise<void> => {
  const parsed = SendSmsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, recipient, body } = parsed.data;
  const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, deviceId));

  const [sms] = await db
    .insert(smsMessagesTable)
    .values({ deviceId, direction: "outbound", sender: device?.phoneNumber ?? "Unknown", recipient, body })
    .returning();

  const [log] = await db
    .insert(commandLogsTable)
    .values({ deviceId, type: "SEND_SMS", payload: JSON.stringify({ recipient, body }), status: "sent" })
    .returning();

  res.json({ success: true, message: "SMS queued successfully", commandId: log.id });
});

router.post("/sms/broadcast", async (req, res): Promise<void> => {
  const parsed = BroadcastSmsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceIds, recipient, body } = parsed.data;
  const devices = await db.select().from(devicesTable);
  const deviceMap = new Map(devices.map((d) => [d.id, d]));

  for (const deviceId of deviceIds) {
    const device = deviceMap.get(deviceId);
    await db
      .insert(smsMessagesTable)
      .values({ deviceId, direction: "outbound", sender: device?.phoneNumber ?? "Unknown", recipient, body });
    await db
      .insert(commandLogsTable)
      .values({ deviceId, type: "SEND_SMS", payload: JSON.stringify({ recipient, body }), status: "sent" });
  }

  res.json({ success: true, message: `Broadcast sent to ${deviceIds.length} device(s)`, commandId: null });
});

router.post("/sms/fetch", async (req, res): Promise<void> => {
  const parsed = FetchSmsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, count } = parsed.data;
  const [log] = await db
    .insert(commandLogsTable)
    .values({ deviceId, type: "SMS_FETCH", payload: JSON.stringify({ count }), status: "sent" })
    .returning();

  res.json({ success: true, message: `Fetching ${count} recent messages`, commandId: log.id });
});

export default router;
