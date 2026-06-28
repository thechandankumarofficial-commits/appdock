import React from "react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Smartphone, Signal, MessageSquare, Activity } from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  const stats = [
    { label: "Total Devices",  value: summary?.totalDevices ?? 0,  sub: null,                             icon: Smartphone,   color: "text-blue-500",   bg: "bg-blue-50"   },
    { label: "Online Now",     value: summary?.onlineDevices ?? 0, sub: `of ${summary?.totalDevices ?? 0}`, icon: Signal,       color: "text-green-500",  bg: "bg-green-50"  },
    { label: "SMS Today",      value: summary?.todaySms ?? 0,      sub: `${summary?.totalSms ?? 0} total`,  icon: MessageSquare, color: "text-purple-500", bg: "bg-purple-50" },
    { label: "Commands Sent",  value: summary?.recentCommands ?? 0, sub: "last 24h",                        icon: Activity,     color: "text-orange-500", bg: "bg-orange-50" },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Page title */}
      <div className="pt-1">
        <h1 className="text-lg font-bold text-gray-900">System Overview</h1>
        <p className="text-xs text-gray-500">Real-time status of your device fleet</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{isLoading ? "—" : value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            {sub && <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>}
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Access</p>
        <div className="space-y-2">
          {[
            { label: "View SMS Inbox",      href: "/sms",              dot: "bg-green-400"  },
            { label: "Send SMS",            href: "/sms/send",         dot: "bg-blue-400"   },
            { label: "Broadcast Message",   href: "/sms/broadcast",    dot: "bg-purple-400" },
            { label: "Manage Devices",      href: "/devices",          dot: "bg-orange-400" },
            { label: "Call Forwarding",     href: "/forwarding",       dot: "bg-teal-400"   },
            { label: "USSD Commands",       href: "/commands/ussd",    dot: "bg-yellow-400" },
            { label: "Command Logs",        href: "/commands/logs",    dot: "bg-gray-400"   },
            { label: "Telegram Settings",   href: "/telegram",         dot: "bg-sky-400"    },
          ].map(({ label, href, dot }) => (
            <a key={href} href={href} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
              <span className={`w-2 h-2 rounded-full ${dot} shrink-0`} />
              <span className="text-sm text-gray-700">{label}</span>
              <span className="ml-auto text-gray-300 text-xs">›</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
