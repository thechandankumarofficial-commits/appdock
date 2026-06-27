import React, { useState } from "react";
import { Link } from "wouter";
import { useListDevices, useDeleteDevice, usePingDevice, getListDevicesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Trash2, Activity, Battery, Hash, Clock, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Devices() {
  const [statusFilter, setStatusFilter] = useState<"all" | "online" | "offline">("all");
  const { data: devices, isLoading } = useListDevices(
    statusFilter === "all" ? {} : { status: statusFilter },
    { query: { queryKey: getListDevicesQueryKey(statusFilter === "all" ? {} : { status: statusFilter }) } }
  );
  const deleteDevice = useDeleteDevice();
  const pingDevice = usePingDevice();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this device? This action cannot be undone.")) {
      deleteDevice.mutate({ deviceId: id }, {
        onSuccess: () => {
          toast({ title: "Device deleted" });
          queryClient.invalidateQueries({ queryKey: getListDevicesQueryKey() });
        },
        onError: (err) => {
          toast({ title: "Failed to delete device", description: err.message, variant: "destructive" });
        }
      });
    }
  };

  const handlePing = (id: number) => {
    pingDevice.mutate({ deviceId: id }, {
      onSuccess: () => {
        toast({ title: "Ping sent successfully" });
      },
      onError: (err) => {
        toast({ title: "Failed to ping device", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Devices</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor connected phones.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Device</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Phone Number</TableHead>
                <TableHead>Battery</TableHead>
                <TableHead>Last Seen</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">Loading devices...</TableCell>
                </TableRow>
              ) : devices && devices.length > 0 ? (
                devices.map((device) => (
                  <TableRow key={device.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-md text-primary">
                          <Smartphone className="h-4 w-4" />
                        </div>
                        <div>
                          <Link href={`/devices/${device.id}`} className="font-medium hover:underline text-primary">
                            {device.name}
                          </Link>
                          <div className="text-xs text-muted-foreground">{device.model}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={device.status === "online" ? "default" : "secondary"} className="capitalize">
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${device.status === "online" ? "bg-white" : "bg-muted-foreground"}`}></span>
                        {device.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                        {device.phoneNumber || "Unknown"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Battery className="h-3.5 w-3.5 text-muted-foreground" />
                        {device.batteryLevel != null ? `${device.batteryLevel}%` : "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        {device.lastSeen ? new Date(device.lastSeen).toLocaleString() : "Never"}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => handlePing(device.id)} disabled={pingDevice.isPending}>
                          <Activity className="h-4 w-4 mr-1.5" /> Ping
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(device.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <AlertTriangle className="h-8 w-8 mb-2 opacity-50" />
                      <p>No devices found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
