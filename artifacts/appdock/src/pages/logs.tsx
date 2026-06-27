import React, { useState } from "react";
import { useListCommandLogs, useListDevices, getListCommandLogsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Activity, TerminalSquare, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Logs() {
  const [deviceId, setDeviceId] = useState<string>("all");

  const queryParams = {
    limit: 100,
    ...(deviceId !== "all" ? { deviceId: parseInt(deviceId, 10) } : {})
  };

  const { data: logs, isLoading, refetch } = useListCommandLogs(queryParams, {
    query: { queryKey: getListCommandLogsQueryKey(queryParams) }
  });

  const { data: devices } = useListDevices();

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "pending": return <Badge variant="outline" className="text-amber-500 border-amber-500/50">Pending</Badge>;
      case "sent": return <Badge variant="outline" className="text-blue-500 border-blue-500/50">Sent</Badge>;
      case "completed": return <Badge variant="outline" className="text-emerald-500 border-emerald-500/50">Completed</Badge>;
      case "failed": return <Badge variant="outline" className="text-destructive border-destructive/50">Failed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Command Logs</h1>
          <p className="text-muted-foreground mt-1">History of all remote operations.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
          <Select value={deviceId} onValueChange={setDeviceId}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Devices" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Devices</SelectItem>
              {devices?.map(d => (
                <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={() => refetch()} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Payload / Result</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Loading logs...</TableCell>
                </TableRow>
              ) : logs && logs.length > 0 ? (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium capitalize">
                        <TerminalSquare className="h-4 w-4 text-muted-foreground" />
                        {log.type}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(log.status)}</TableCell>
                    <TableCell className="text-muted-foreground">{log.deviceName}</TableCell>
                    <TableCell className="max-w-[300px]">
                      <div className="space-y-1">
                        {log.payload && (
                          <div className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded truncate" title={log.payload}>
                            P: {log.payload}
                          </div>
                        )}
                        {log.result && (
                          <div className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded truncate" title={log.result}>
                            R: {log.result}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <Activity className="h-8 w-8 mb-2 opacity-50" />
                      <p>No logs found</p>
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
