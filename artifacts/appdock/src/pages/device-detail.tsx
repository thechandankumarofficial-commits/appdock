import React from "react";
import { useParams, Link } from "wouter";
import { useGetDevice, useGetDeviceSummary, usePingDevice, getGetDeviceQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Activity, MessageSquare, TerminalSquare, Settings, ArrowLeft, Battery, Clock, Hash, Signal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DeviceDetail() {
  const params = useParams();
  const deviceId = parseInt(params.deviceId || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: device, isLoading: loadingDevice } = useGetDevice(deviceId, { 
    query: { enabled: !!deviceId, queryKey: getGetDeviceQueryKey(deviceId) } 
  });
  
  const { data: summary, isLoading: loadingSummary } = useGetDeviceSummary(deviceId, { 
    query: { enabled: !!deviceId } 
  });

  const pingDevice = usePingDevice();

  const handlePing = () => {
    pingDevice.mutate({ deviceId }, {
      onSuccess: () => {
        toast({ title: "Ping sent successfully" });
      },
      onError: (err) => {
        toast({ title: "Failed to ping device", description: err.message, variant: "destructive" });
      }
    });
  };

  if (loadingDevice || loadingSummary) {
    return <div className="p-8">Loading device details...</div>;
  }

  if (!device) {
    return <div className="p-8 text-destructive">Device not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/devices"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{device.name}</h1>
            <Badge variant={device.status === "online" ? "default" : "secondary"} className="capitalize">
              <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${device.status === "online" ? "bg-white" : "bg-muted-foreground"}`}></span>
              {device.status}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">{device.model} • Added {new Date(device.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button onClick={handlePing} disabled={pingDevice.isPending}>
            <Activity className="h-4 w-4 mr-2" /> Ping Device
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Device Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6 text-sm">
              <div>
                <dt className="text-muted-foreground flex items-center gap-2 mb-1"><Hash className="h-4 w-4" /> Phone Number</dt>
                <dd className="font-medium">{device.phoneNumber || "Unknown"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground flex items-center gap-2 mb-1"><Smartphone className="h-4 w-4" /> Model</dt>
                <dd className="font-medium">{device.model}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground flex items-center gap-2 mb-1"><Battery className="h-4 w-4" /> Battery Level</dt>
                <dd className="font-medium">{device.batteryLevel != null ? `${device.batteryLevel}%` : "Unknown"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground flex items-center gap-2 mb-1"><Signal className="h-4 w-4" /> SIM Slots</dt>
                <dd className="font-medium">{device.simSlots || "Unknown"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground flex items-center gap-2 mb-1"><Clock className="h-4 w-4" /> Last Seen</dt>
                <dd className="font-medium">{device.lastSeen ? new Date(device.lastSeen).toLocaleString() : "Never"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground flex items-center gap-2 mb-1"><Settings className="h-4 w-4" /> SMS Forwarding</dt>
                <dd className="font-medium">
                  {device.smsForwardEnabled ? (
                    <span className="text-emerald-500">Active (to {device.forwardNumber})</span>
                  ) : "Disabled"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-6 md:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Activity Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Total SMS</span>
                <span className="font-medium">{summary?.totalSms || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground pl-6">Sent</span>
                <span className="font-medium text-blue-500">{summary?.sentSms || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground pl-6">Received</span>
                <span className="font-medium text-emerald-500">{summary?.receivedSms || 0}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-border">
                <span className="text-sm text-muted-foreground flex items-center gap-2"><TerminalSquare className="h-4 w-4" /> Commands Sent</span>
                <span className="font-medium">{summary?.commandsSent || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/sms/send?device=${device.id}`}>
                  <MessageSquare className="h-4 w-4 mr-2" /> Send SMS
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/commands/ussd?device=${device.id}`}>
                  <TerminalSquare className="h-4 w-4 mr-2" /> Run USSD Code
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
