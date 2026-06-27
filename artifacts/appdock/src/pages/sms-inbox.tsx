import React, { useState } from "react";
import { useListSms, useListDevices, getListSmsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowDownLeft, ArrowUpRight, MessageSquare, Smartphone } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

export default function SmsInbox() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [deviceId, setDeviceId] = useState<string>("all");

  const queryParams = {
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(deviceId !== "all" ? { deviceId: parseInt(deviceId, 10) } : {})
  };

  const { data: smsData, isLoading } = useListSms(queryParams, {
    query: { queryKey: getListSmsQueryKey(queryParams) }
  });

  const { data: devices } = useListDevices();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SMS Inbox</h1>
          <p className="text-muted-foreground mt-1">View incoming and outgoing messages across your fleet.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-[250px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search messages..." 
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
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
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Loading messages...</TableCell>
                </TableRow>
              ) : smsData?.messages && smsData.messages.length > 0 ? (
                smsData.messages.map((msg) => (
                  <TableRow key={msg.id}>
                    <TableCell>
                      {msg.direction === "inbound" ? (
                        <div className="bg-emerald-500/10 p-2 rounded-full text-emerald-500 w-8 h-8 flex items-center justify-center">
                          <ArrowDownLeft className="h-4 w-4" />
                        </div>
                      ) : (
                        <div className="bg-blue-500/10 p-2 rounded-full text-blue-500 w-8 h-8 flex items-center justify-center">
                          <ArrowUpRight className="h-4 w-4" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap">
                      {msg.direction === "inbound" ? msg.sender : msg.recipient}
                    </TableCell>
                    <TableCell className="max-w-[300px] sm:max-w-[400px]">
                      <div className="truncate" title={msg.body}>{msg.body}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
                        <Smartphone className="h-3 w-3" />
                        {msg.deviceName}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap text-sm">
                      {new Date(msg.timestamp).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <MessageSquare className="h-8 w-8 mb-2 opacity-50" />
                      <p>No messages found</p>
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
