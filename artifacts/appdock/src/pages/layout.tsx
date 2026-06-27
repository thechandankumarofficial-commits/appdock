import React from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, Smartphone, MessageSquare, MessagesSquare, Send,
  PhoneForwarded, TerminalSquare, Activity, Package, Bot, Download, LogOut, ChevronDown
} from "lucide-react";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarFooter,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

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
        }
      });
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar variant="sidebar" collapsible="icon">
          <SidebarContent>
            <div className="flex h-16 items-center px-4 mb-4 mt-2">
              <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
                <div className="bg-primary text-primary-foreground p-1 rounded-md w-8 h-8 flex items-center justify-center">AD</div>
                <span className="group-data-[collapsible=icon]:hidden">AppDock</span>
              </div>
            </div>

            <SidebarGroup>
              <SidebarGroupLabel>Overview</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/dashboard"}>
                      <Link href="/dashboard">
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.startsWith("/devices")}>
                      <Link href="/devices">
                        <Smartphone className="w-4 h-4" />
                        <span>Devices</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Messaging</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/sms"}>
                      <Link href="/sms">
                        <MessageSquare className="w-4 h-4" />
                        <span>Inbox</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/sms/send"}>
                      <Link href="/sms/send">
                        <Send className="w-4 h-4" />
                        <span>Send SMS</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/sms/broadcast"}>
                      <Link href="/sms/broadcast">
                        <MessagesSquare className="w-4 h-4" />
                        <span>Broadcast</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Operations</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/forwarding"}>
                      <Link href="/forwarding">
                        <PhoneForwarded className="w-4 h-4" />
                        <span>Forwarding</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/commands/ussd"}>
                      <Link href="/commands/ussd">
                        <TerminalSquare className="w-4 h-4" />
                        <span>USSD Codes</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/commands/logs"}>
                      <Link href="/commands/logs">
                        <Activity className="w-4 h-4" />
                        <span>Command Logs</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Settings</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/packages"}>
                      <Link href="/packages">
                        <Package className="w-4 h-4" />
                        <span>Packages</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/telegram"}>
                      <Link href="/telegram">
                        <Bot className="w-4 h-4" />
                        <span>Telegram</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/download"}>
                      <Link href="/download">
                        <Download className="w-4 h-4" />
                        <span>Download App</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton size="lg" className="w-full justify-between">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center text-primary font-bold">
                          {user?.userId?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div className="flex flex-col items-start text-sm group-data-[collapsible=icon]:hidden">
                          <span className="font-medium truncate max-w-[100px]">{user?.userId || "Loading..."}</span>
                          <span className="text-xs text-muted-foreground capitalize">{user?.role || "user"}</span>
                        </div>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem className="text-destructive cursor-pointer" onSelect={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
          <div className="flex-1 overflow-auto p-4 md:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
