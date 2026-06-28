import React, { useState, useEffect } from "react";
import { useListSms, useGetMe, getListSmsQueryKey } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { Search, Bell, BellOff } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useSmsPushNotifications } from "@/hooks/use-sms-notifications";

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString("en-IN", {
    month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: true,
  }).replace(",", "");
}

function formatExpiry(dateStr: string): string {
  const d = new Date(dateStr);
  return `VALID TILL ${d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}`;
}

async function fetchMarquee() {
  const res = await fetch("/api/settings/marquee");
  if (!res.ok) throw new Error("Failed");
  return res.json() as Promise<{ enabled: boolean; text: string; color: string; bgColor: string; speed: string }>;
}

async function fetchMyPackage() {
  const token = localStorage.getItem("appdock_token");
  const res = await fetch("/api/packages/my", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) return null;
  return res.json() as Promise<{ packageName: string; expiresAt: string; maxDevices: number } | null>;
}

export default function SmsInbox() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");

  useEffect(() => {
    if ("Notification" in window) setNotifPermission(Notification.permission);
  }, []);

  function requestNotifications() {
    if (!("Notification" in window)) return;
    Notification.requestPermission().then((perm) => setNotifPermission(perm));
  }

  const queryParams = debouncedSearch ? { search: debouncedSearch } : {};
  const { data: smsData, isLoading } = useListSms(queryParams, {
    query: { queryKey: getListSmsQueryKey(queryParams), refetchInterval: 5000 },
  });
  const { data: user } = useGetMe({ query: { retry: false } });
  const { data: marquee } = useQuery({ queryKey: ["marquee"], queryFn: fetchMarquee, staleTime: 30000 });
  const { data: myPkg } = useQuery({ queryKey: ["my-package"], queryFn: fetchMyPackage, staleTime: 60000 });

  const messages = smsData?.messages ?? [];
  const total = smsData?.total ?? messages.length;

  useSmsPushNotifications(messages, notifPermission === "granted");

  return (
    <div className="bg-gray-50 min-h-full">
      {/* Push Notification Permission Banner */}
      {notifPermission === "default" && (
        <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="text-xs text-blue-700">Enable notifications to get alerts when new SMS arrive</span>
          </div>
          <button
            onClick={requestNotifications}
            className="text-xs font-semibold text-white bg-blue-500 hover:bg-blue-600 px-3 py-1 rounded shrink-0"
          >
            Enable
          </button>
        </div>
      )}
      {notifPermission === "granted" && (
        <div className="bg-green-50 border-b border-green-100 px-4 py-1.5 flex items-center gap-2">
          <Bell className="w-3.5 h-3.5 text-green-500" />
          <span className="text-xs text-green-700 font-medium">Push notifications ON — you'll be alerted on every new SMS</span>
        </div>
      )}
      {notifPermission === "denied" && (
        <div className="bg-gray-50 border-b border-gray-100 px-4 py-1.5 flex items-center gap-2">
          <BellOff className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-400">Notifications blocked — allow in browser settings to receive alerts</span>
        </div>
      )}

      {/* ── Animated Marquee Banner ── */}
      {(marquee?.enabled ?? true) && (
        <div
          className="overflow-hidden py-1.5"
          style={{ backgroundColor: marquee?.bgColor ?? "#fef2f2" }}
        >
          <div
            className="whitespace-nowrap text-xs font-semibold"
            style={{
              color: marquee?.color ?? "#dc2626",
              animation: `scroll-logic ${marquee?.speed ?? "25s"} linear infinite`,
              display: "inline-block",
            }}
          >
            {marquee?.text ?? "APK सही हो गया है अब आप सभी अच्छे से काम कर सकते हैं | The problem is solved, now you can work fine."}
          </div>
        </div>
      )}

      {/* ── User Info Card ── */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-base font-bold text-gray-900">
              User: {user?.userId ?? "—"}
            </p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-sm font-semibold text-gray-600">
                {myPkg?.packageName ?? "—"}
              </span>
              {myPkg?.expiresAt && (
                <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded tracking-wide">
                  {formatExpiry(myPkg.expiresAt)}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-green-500 text-white text-[11px] font-bold px-2.5 py-1.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            LIVE STREAM
          </div>
        </div>
      </div>

      {/* ── Search ── */}
      <div className="bg-white px-4 py-2 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search sender, message, number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* ── Section Header ── */}
      <div className="px-4 py-2 bg-gray-50 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Incoming Messages ({total.toLocaleString()})
        </span>
        <span className="flex items-center gap-1.5 text-[10px] text-green-600 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          LIVE
        </span>
      </div>

      {/* ── Message List ── */}
      <div className="divide-y divide-gray-100">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No messages found</div>
        ) : (
          messages.map((msg, idx) => (
            <div key={msg.id} className="bg-white px-4 py-3">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="bg-slate-700 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    #{idx + 1}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    ID: {String(msg.id).padStart(8, "0").slice(0, 16)}
                  </span>
                </div>
                <span className="text-[10px] text-gray-500 font-medium">
                  {msg.deviceName ?? "Unknown Device"}
                </span>
              </div>

              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-bold text-gray-900">
                  From: <span className="text-blue-700">{msg.sender ?? msg.recipient}</span>
                </span>
                <span className="text-xs text-gray-500">
                  To: <span className="font-semibold text-gray-700">SIM 1</span>
                </span>
              </div>

              <p className="text-sm text-gray-700 leading-relaxed mb-2 whitespace-pre-wrap break-words">
                {msg.body}
              </p>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-gray-400">{formatDate(msg.timestamp)}</span>
                <span className="text-[11px] text-blue-500 font-medium">{timeAgo(msg.timestamp)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
