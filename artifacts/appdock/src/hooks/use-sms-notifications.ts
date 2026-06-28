import { useEffect, useRef } from "react";

interface SmsMessage {
  id: number;
  sender?: string | null;
  body: string;
  deviceName?: string | null;
}

export function useSmsPushNotifications(messages: SmsMessage[], enabled: boolean) {
  const seenIds = useRef<Set<number>>(new Set());
  const permissionRef = useRef<NotificationPermission>("default");

  // Request permission once on mount
  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
      permissionRef.current = "granted";
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then((perm) => {
        permissionRef.current = perm;
      });
    } else {
      permissionRef.current = "denied";
    }
  }, []);

  // Watch for new messages and fire notifications
  useEffect(() => {
    if (!enabled || !messages.length) return;
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const newMessages = messages.filter((m) => !seenIds.current.has(m.id));

    // On first load, just populate seen IDs silently
    if (seenIds.current.size === 0) {
      messages.forEach((m) => seenIds.current.add(m.id));
      return;
    }

    newMessages.forEach((msg) => {
      seenIds.current.add(msg.id);
      try {
        const n = new Notification(`New SMS — ${msg.sender ?? "Unknown"}`, {
          body: msg.body.slice(0, 120),
          icon: "/favicon.svg",
          tag: `sms-${msg.id}`,
          badge: "/favicon.svg",
        });
        // Auto-close after 6 seconds
        setTimeout(() => n.close(), 6000);
      } catch {
        // Notifications may fail silently (e.g., focus restrictions)
      }
    });
  }, [messages, enabled]);
}
