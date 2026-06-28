import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Smartphone, BarChart2, Download, LogOut } from "lucide-react";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const NAV = [
  { label: "Home",     icon: Home,       href: "/dashboard" },
  { label: "Devices",  icon: Smartphone, href: "/devices"   },
  { label: "Data",     icon: BarChart2,  href: "/sms"       },
  { label: "Download", icon: Download,   href: "/download"  },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: user } = useGetMe({ query: { retry: false } });
  const logout = useLogout();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    if (window.confirm("Confirm Logout?")) {
      logout.mutate(undefined, {
        onSuccess: () => {
          localStorage.removeItem("appdock_token");
          queryClient.clear();
          setLocation("/login");
        },
      });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-12 flex items-center justify-center">
        <span className="text-base font-semibold text-gray-800 tracking-wide">AppDock</span>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto mt-12 mb-16">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 h-16 flex items-center justify-around px-2">
        {NAV.map(({ label, icon: Icon, href }) => {
          const active = location === href || (href !== "/dashboard" && location.startsWith(href));
          return (
            <Link key={href} href={href} className="flex flex-col items-center gap-0.5 flex-1">
              <Icon
                className={`w-5 h-5 ${active ? "text-blue-600" : "text-gray-400"}`}
                strokeWidth={active ? 2.5 : 1.8}
              />
              <span className={`text-[10px] font-medium ${active ? "text-blue-600" : "text-gray-400"}`}>
                {label}
              </span>
            </Link>
          );
        })}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 flex-1"
        >
          <LogOut className="w-5 h-5 text-red-400" strokeWidth={1.8} />
          <span className="text-[10px] font-medium text-red-400">Logout</span>
        </button>
      </nav>
    </div>
  );
}
