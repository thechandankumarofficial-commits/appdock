import React, { useState } from "react";
import { useLocation } from "wouter";
import { useBroadcastSms, useListDevices, getListSmsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { MessagesSquare, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SmsBroadcast() {
  const [location, setLocation] = useLocation();
  const [selectedDevices, setSelectedDevices] = useState<number[]>([]);
  const [recipient, setRecipient] = useState("");
  const [body, setBody] = useState("");

  const { data: devices } = useListDevices({ status: "online" });
  const broadcastSms = useBroadcastSms();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleToggleDevice = (id: number) => {
    setSelectedDevices(prev => 
      prev.includes(id) ? prev.filter(deviceId => deviceId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (!devices) return;
    if (selectedDevices.length === devices.length) {
      setSelectedDevices([]);
    } else {
      setSelectedDevices(devices.map(d => d.id));
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDevices.length === 0 || !recipient || !body) return;

    broadcastSms.mutate({
      data: {
        deviceIds: selectedDevices,
        recipient,
        body
      }
    }, {
      onSuccess: () => {
        toast({ title: "Broadcast queued successfully" });
        queryClient.invalidateQueries({ queryKey: getListSmsQueryKey() });
        setLocation("/sms");
      },
      onError: (err) => {
        toast({ title: "Failed to queue broadcast", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Broadcast SMS</h1>
        <p className="text-muted-foreground mt-1">Send the same message from multiple devices simultaneously.</p>
      </div>

      <Card>
        <form onSubmit={handleSend}>
          <CardHeader>
            <CardTitle>Broadcast Configuration</CardTitle>
            <CardDescription>Select devices to participate in the broadcast.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Select Devices</Label>
                <Button type="button" variant="ghost" size="sm" onClick={handleSelectAll}>
                  {selectedDevices.length === devices?.length ? "Deselect All" : "Select All"}
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-border rounded-md p-3 max-h-[200px] overflow-y-auto bg-muted/20">
                {devices?.map(device => (
                  <div key={device.id} className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md">
                    <Checkbox 
                      id={`device-${device.id}`} 
                      checked={selectedDevices.includes(device.id)}
                      onCheckedChange={() => handleToggleDevice(device.id)}
                    />
                    <Label htmlFor={`device-${device.id}`} className="font-normal cursor-pointer flex-1 truncate">
                      {device.name} <span className="text-muted-foreground">({device.phoneNumber})</span>
                    </Label>
                  </div>
                ))}
                {devices?.length === 0 && (
                  <div className="col-span-full text-center text-muted-foreground py-4 text-sm">
                    No online devices available for broadcasting.
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{selectedDevices.length} devices selected</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="recipient">Recipient Phone Number</Label>
              <Input 
                id="recipient" 
                placeholder="+1234567890" 
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="body">Message Body</Label>
              <Textarea 
                id="body" 
                placeholder="Type your message here..." 
                className="min-h-[120px]"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground text-right">{body.length} characters</p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t border-border pt-6">
            <Button variant="outline" type="button" onClick={() => window.history.back()}>Cancel</Button>
            <Button type="submit" disabled={broadcastSms.isPending || selectedDevices.length === 0 || !recipient || !body}>
              {broadcastSms.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MessagesSquare className="w-4 h-4 mr-2" />}
              Start Broadcast
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
