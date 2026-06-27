import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, devicesTable, commandLogsTable, smsMessagesTable, forwardingRulesTable } from "@workspace/db";
import {
  ListDevicesQueryParams,
  GetDeviceParams,
  DeleteDeviceParams,
  GetDeviceSummaryParams,
  PingDeviceParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/devices", async (req, res): Promise<void> => {
  const parsed = ListDevicesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { status } = parsed.data;
  let devices = await db.select().from(devicesTable).orderBy(desc(devicesTable.createdAt));

  if (status && status !== "all") {
    devices = devices.filter((d) => d.status === status);
  }

  res.json(
    devices.map((d) => ({
      ...d,
      lastSeen: d.lastSeen?.toISOString() ?? null,
      createdAt: d.createdAt.toISOString(),
    }))
  );
});

router.get("/devices/:deviceId", async (req, res): Promise<void> => {
  const params = GetDeviceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, params.data.deviceId));
  if (!device) {
    res.status(404).json({ error: "Device not found" });
    return;
  }

  res.json({
    ...device,
    lastSeen: device.lastSeen?.toISOString() ?? null,
    createdAt: device.createdAt.toISOString(),
  });
});

router.delete("/devices/:deviceId", async (req, res): Promise<void> => {
  const params = DeleteDeviceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(devicesTable).where(eq(devicesTable.id, params.data.deviceId));
  res.json({ success: true });
});

router.get("/devices/:deviceId/summary", async (req, res): Promise<void> => {
  const params = GetDeviceSummaryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { deviceId } = params.data;
  const smsList = await db.select().from(smsMessagesTable).where(eq(smsMessagesTable.deviceId, deviceId));
  const commandsList = await db.select().from(commandLogsTable).where(eq(commandLogsTable.deviceId, deviceId));
  const [fwdRule] = await db.select().from(forwardingRulesTable).where(eq(forwardingRulesTable.deviceId, deviceId));

  const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, deviceId));

  res.json({
    deviceId,
    totalSms: smsList.length,
    sentSms: smsList.filter((s) => s.direction === "outbound").length,
    receivedSms: smsList.filter((s) => s.direction === "inbound").length,
    commandsSent: commandsList.length,
    isForwarding: fwdRule?.active ?? false,
    lastActiveAt: device?.lastSeen?.toISOString() ?? null,
  });
});

router.post("/devices/:deviceId/ping", async (req, res): Promise<void> => {
  const params = PingDeviceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { deviceId } = params.data;
  const [log] = await db
    .insert(commandLogsTable)
    .values({ deviceId, type: "PING", status: "sent" })
    .returning();

  await db
    .update(devicesTable)
    .set({ lastSeen: new Date() })
    .where(eq(devicesTable.id, deviceId));

  res.json({ success: true, message: "Ping sent successfully", commandId: log.id });
});

router.get("/download/link", async (req, res): Promise<void> => {
  const { appSettings } = await import("@workspace/db/schema");
  const { eq } = await import("drizzle-orm");
  const path = await import("path");
  const fs = await import("fs");

  const [urlRow] = await db.select().from(appSettings).where(eq(appSettings.key, "apk_download_url"));
  const [verRow] = await db.select().from(appSettings).where(eq(appSettings.key, "apk_version"));

  // Check if local APK file exists
  const localApk = path.join(process.cwd(), "uploads", "appdock.apk");
  const localExists = fs.existsSync(localApk);

  const host = req.headers.host ?? "localhost";
  const protocol = req.headers["x-forwarded-proto"] ?? "https";
  const localApkUrl = `${protocol}://${host}/api/download/apk`;

  res.json({
    downloadUrl: urlRow?.value ?? (localExists ? localApkUrl : null),
    version: verRow?.value ?? "v1.02",
    qrCodeUrl: null,
    instructions: "Download and install the APK on your Android device. Enable 'Install from unknown sources' in your device settings if prompted. Open the app and enter your User ID and Security PIN to register the device.",
  });
});

router.get("/download/apk", async (_req, res): Promise<void> => {
  const path = await import("path");
  const fs = await import("fs");
  const apkPath = path.join(process.cwd(), "uploads", "appdock.apk");

  if (!fs.existsSync(apkPath)) {
    res.status(404).json({ error: "APK not found on server." });
    return;
  }

  res.setHeader("Content-Type", "application/vnd.android.package-archive");
  res.setHeader("Content-Disposition", "attachment; filename=appdock.apk");
  res.sendFile(apkPath);
});

export default router;
