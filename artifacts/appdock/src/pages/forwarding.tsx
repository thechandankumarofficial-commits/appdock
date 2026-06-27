import React, { useState } from "react";
import { useListForwardingRules, useSetForwarding, useCancelForwarding, useToggleSmsForwarding, useListDevices, getListForwardingRulesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { PhoneForwarded, Trash2, Smartphone, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Forwarding() {
  const [deviceId, setDeviceId] = useState("");
  const [toNumber, setToNumber] = useState("");

  const { data: rules, isLoading: loadingRules } = useListForwardingRules();
  const { data: devices } = useListDevices();
  
  const setForwarding = useSetForwarding();
  const cancelForwarding = useCancelForwarding();
  const toggleSmsForwarding = useToggleSmsForwarding();
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceId || !toNumber) return;

    setForwarding.mutate({
      data: { deviceId: parseInt(deviceId, 10), toNumber }
    }, {
      onSuccess: () => {
        toast({ title: "Forwarding rule added" });
        queryClient.invalidateQueries({ queryKey: getListForwardingRulesQueryKey() });
        setDeviceId("");
        setToNumber("");
      },
      onError: (err) => {
        toast({ title: "Failed to add rule", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleCancelRule = (deviceIdToCancel: number) => {
    if (window.confirm("Cancel forwarding for this device?")) {
      cancelForwarding.mutate({
        data: { deviceId: deviceIdToCancel }
      }, {
        onSuccess: () => {
          toast({ title: "Forwarding cancelled" });
          queryClient.invalidateQueries({ queryKey: getListForwardingRulesQueryKey() });
        },
        onError: (err) => {
          toast({ title: "Failed to cancel forwarding", description: err.message, variant: "destructive" });
        }
      });
    }
  };

  const handleToggleSms = (deviceIdToToggle: number, enabled: boolean, currentForwardTo: string) => {
    toggleSmsForwarding.mutate({
      data: { deviceId: deviceIdToToggle, enabled, forwardTo: enabled ? currentForwardTo : null }
    }, {
      onSuccess: () => {
        toast({ title: `SMS Forwarding ${enabled ? 'enabled' : 'disabled'}` });
        queryClient.invalidateQueries({ queryKey: getListForwardingRulesQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Failed to toggle SMS forwarding", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Call & SMS Forwarding</h1>
        <p className="text-muted-foreground mt-1">Manage routing rules for incoming calls and messages.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1 h-fit">
          <form onSubmit={handleAddRule}>
            <CardHeader>
              <CardTitle>New Forwarding Rule</CardTitle>
              <CardDescription>Setup call forwarding on a device.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="device">Source Device</Label>
                <Select value={deviceId} onValueChange={setDeviceId} required>
                  <SelectTrigger id="device">
                    <SelectValue placeholder="Select device" />
                  </SelectTrigger>
                  <SelectContent>
                    {devices?.filter(d => d.status === "online").map(d => (
                      <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="toNumber">Forward To Number</Label>
                <Input 
                  id="toNumber" 
                  placeholder="+1234567890" 
                  value={toNumber}
                  onChange={(e) => setToNumber(e.target.value)}
                  required
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={setForwarding.isPending || !deviceId || !toNumber}>
                {setForwarding.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <PhoneForwarded className="w-4 h-4 mr-2" />}
                Activate Forwarding
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Active Rules</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Device</TableHead>
                  <TableHead>Forward To</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingRules ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">Loading rules...</TableCell>
                  </TableRow>
                ) : rules && rules.length > 0 ? (
                  rules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <div className="flex items-center gap-2 font-medium">
                          <Smartphone className="h-4 w-4 text-muted-foreground" />
                          {rule.deviceName}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{rule.toNumber}</TableCell>
                      <TableCell>
                        <Badge variant={rule.active ? "default" : "secondary"}>
                          {rule.active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10" 
                          onClick={() => handleCancelRule(rule.deviceId)}
                        >
                          <Trash2 className="h-4 w-4 mr-1.5" /> Cancel
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      No active forwarding rules found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
