import React, { useState } from "react";
import { useRunUssd, useListDevices } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TerminalSquare, Loader2, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Ussd() {
  const [deviceId, setDeviceId] = useState("");
  const [code, setCode] = useState("");
  const [lastResult, setLastResult] = useState<string | null>(null);

  const { data: devices } = useListDevices({ status: "online" });
  const runUssd = useRunUssd();
  const { toast } = useToast();

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceId || !code) return;

    setLastResult(null);

    runUssd.mutate({
      data: { deviceId: parseInt(deviceId, 10), code }
    }, {
      onSuccess: (res) => {
        toast({ title: "USSD command executed" });
        if (res.message) {
          setLastResult(res.message);
        } else {
          setLastResult("Command sent. Check logs for response.");
        }
      },
      onError: (err) => {
        toast({ title: "Failed to run USSD", description: err.message, variant: "destructive" });
        setLastResult(`Error: ${err.message}`);
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Run USSD Code</h1>
        <p className="text-muted-foreground mt-1">Execute carrier commands remotely on your devices.</p>
      </div>

      <Card>
        <form onSubmit={handleRun}>
          <CardHeader>
            <CardTitle>Execute USSD</CardTitle>
            <CardDescription>Target device must be online.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="device">Target Device</Label>
              <Select value={deviceId} onValueChange={setDeviceId} required>
                <SelectTrigger id="device">
                  <SelectValue placeholder="Select a device" />
                </SelectTrigger>
                <SelectContent>
                  {devices?.map(d => (
                    <SelectItem key={d.id} value={d.id.toString()}>{d.name} ({d.phoneNumber})</SelectItem>
                  ))}
                  {devices?.length === 0 && (
                    <SelectItem value="none" disabled>No online devices available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="code">USSD Code</Label>
              <Input 
                id="code" 
                placeholder="e.g. *123#" 
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="font-mono text-lg"
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t border-border pt-6">
            <div className="text-sm text-muted-foreground flex items-center">
              <Info className="w-4 h-4 mr-1.5" /> Responses may take a few seconds
            </div>
            <Button type="submit" disabled={runUssd.isPending || !deviceId || !code}>
              {runUssd.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <TerminalSquare className="w-4 h-4 mr-2" />}
              Run Command
            </Button>
          </CardFooter>
        </form>
      </Card>

      {lastResult && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center text-primary">
              <TerminalSquare className="w-4 h-4 mr-2" /> Result
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-sm whitespace-pre-wrap break-words">{lastResult}</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
