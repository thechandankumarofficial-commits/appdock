import React, { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetDevice,
  useGetDeviceSummary,
  usePingDevice,
  useListSms,
  getGetDeviceQueryKey,
  getListSmsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Smartphone, Phone, Battery, Signal, Clock,
  Settings, Radio, MessageSquare, Send, TerminalSquare,
  RefreshCw, ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString("en-IN", {
    month: "short", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: true,
  }).replace(",", "");
}

export default function DeviceDetail() {
  const params = useParams();
  const deviceId = parseInt(params.deviceId || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"info" | "sms">("info");

  const { data: device, isLoading: loadingDevice } = useGetDevice(deviceId, {
    query: { enabled: !!deviceId, queryKey: getGetDeviceQueryKey(deviceId) },
  });
  const { data: summary } = useGetDeviceSummary(deviceId, {
    query: { enabled: !!deviceId },
  });
  const smsParams = { deviceId };
  const { data: smsData, isLoading: loadingSms, refetch: refetchSms } = useListSms(smsParams, {
    query: {
      enabled: !!deviceId && activeTab === "sms",
      queryKey: getListSmsQueryKey(smsParams),
      refetchInterval: activeTab === "sms" ? 8000 : false,
    },
  });
  const pingDevice = usePingDevice();

  function handlePing() {
    pingDevice.mutate({ deviceId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDeviceQueryKey(deviceId) });
        toast({ title: "Ping sent!", description: "Device will respond if online." });
      },
      onError: () => toast({ title: "Ping failed", variant: "destructive" }),
    });
  }

  if (loadingDevice) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="text-gray-400 text-sm">Loading device...</div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="p-4">
        <button onClick={() => setLocation("/devices")} className="flex items-center gap-2 text-blue-600 text-sm mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Devices
        </button>
        <p className="text-red-500 text-sm">Device not found.</p>
      </div>
    );
  }

  const messages = smsData?.messages ?? [];

  return (
    <div className="bg-gray-50 min-h-full">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setLocation("/devices")} className="text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-gray-900 text-base truncate">{device.name}</h1>
          <p className="text-xs text-gray-400 truncate">{device.model ?? "Unknown model"}</p>
        </div>
        <span className={`text-[10px] font-bold px-2 py-1 rounded ${device.status === "online" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
          {device.status === "online" ? "● ONLINE" : "● OFFLINE"}
        </span>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 flex">
        <button
          onClick={() => setActiveTab("info")}
          className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === "info" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-400"}`}
        >
          Device Info
        </button>
        <button
          onClick={() => setActiveTab("sms")}
          className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === "sms" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-400"}`}
        >
          Messages {summary?.totalSms ? `(${summary.totalSms})` : ""}
        </button>
      </div>

      {/* ── INFO TAB ── */}
      {activeTab === "info" && (
        <div className="p-4 space-y-4">
          {/* Key info cards */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Phone,       label: "Phone Number",   value: device.phoneNumber ?? "—"                                     },
              { icon: Smartphone,  label: "Model",          value: device.model ?? "—"                                           },
              { icon: Battery,     label: "Battery",        value: device.batteryLevel != null ? `${device.batteryLevel}%` : "—" },
              { icon: Signal,      label: "SIM Slots",      value: String(device.simSlots ?? "—")                                },
              { icon: Clock,       label: "Last Seen",      value: device.lastSeen ? timeAgo(device.lastSeen) : "Never"          },
              { icon: Settings,    label: "SMS Forwarding", value: device.smsForwardEnabled ? `→ ${device.forwardNumber}` : "Off"},
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-medium uppercase tracking-wide">{label}</span>
                </div>
                <p className="text-sm font-semibold text-gray-800 truncate">{value}</p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Activity Stats</p>
            <div className="space-y-2">
              {[
                { label: "Total SMS",      value: summary?.totalSms ?? 0,      color: "text-gray-700" },
                { label: "Received",       value: summary?.receivedSms ?? 0,   color: "text-green-600"},
                { label: "Sent",           value: summary?.sentSms ?? 0,       color: "text-blue-600" },
                { label: "Commands Sent",  value: summary?.commandsSent ?? 0,  color: "text-purple-600"},
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className={`text-sm font-bold ${color}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Actions</p>
            <div className="space-y-2">
              <button
                onClick={handlePing}
                disabled={pingDevice.isPending}
                className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium"
              >
                <Radio className="w-4 h-4" />
                {pingDevice.isPending ? "Pinging..." : "Ping Device"}
                <ChevronRight className="w-4 h-4 ml-auto" />
              </button>
              <Link
                href={`/sms/send?device=${device.id}`}
                className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 text-sm font-medium"
              >
                <Send className="w-4 h-4" />
                Send SMS to this device
                <ChevronRight className="w-4 h-4 ml-auto" />
              </Link>
              <Link
                href={`/commands/ussd?device=${device.id}`}
                className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-sm font-medium"
              >
                <TerminalSquare className="w-4 h-4" />
                Run USSD Command
                <ChevronRight className="w-4 h-4 ml-auto" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── SMS TAB ── */}
      {activeTab === "sms" && (
        <div>
          {/* SMS header */}
          <div className="px-4 py-2 bg-gray-50 flex items-center justify-between border-b border-gray-100">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Messages ({smsData?.total ?? 0})
            </span>
            <button onClick={() => refetchSms()} className="text-gray-400 hover:text-blue-500">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {loadingSms ? (
            <div className="p-8 text-center text-gray-400 text-sm">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No messages for this device</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {messages.map((msg, idx) => (
                <div key={msg.id} className="bg-white px-4 py-3">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-slate-700 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        #{idx + 1}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        ID: {String(msg.id).padStart(8, "0")}
                      </span>
                    </div>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${msg.direction === "inbound" ? "bg-green-50 text-green-600" : "bg-blue-50 text-blue-600"}`}>
                      {msg.direction === "inbound" ? "↓ IN" : "↑ OUT"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-gray-900">
                      From: <span className="text-blue-700">{msg.sender ?? "—"}</span>
                    </span>
                    <span className="text-xs text-gray-500">
                      To: <span className="font-semibold text-gray-700">{msg.recipient ?? "SIM 1"}</span>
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
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
