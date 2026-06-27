import React, { useState } from "react";
import { useLocation } from "wouter";
import { useSendSms, useListDevices, getListSmsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SmsSend() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialDeviceId = searchParams.get("device") || "";

  const [deviceId, setDeviceId] = useState(initialDeviceId);
  const [recipient, setRecipient] = useState("");
  const [body, setBody] = useState("");

  const { data: devices } = useListDevices({ status: "online" });
  const sendSms = useSendSms();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceId || !recipient || !body) return;

    sendSms.mutate({
      data: {
        deviceId: parseInt(deviceId, 10),
        recipient,
        body
      }
    }, {
      onSuccess: () => {
        toast({ title: "SMS Queued for sending" });
        queryClient.invalidateQueries({ queryKey: getListSmsQueryKey() });
        setLocation("/sms");
      },
      onError: (err) => {
        toast({ title: "Failed to send SMS", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Send SMS</h1>
        <p className="text-muted-foreground mt-1">Send a text message from a specific device.</p>
      </div>

      <Card>
        <form onSubmit={handleSend}>
          <CardHeader>
            <CardTitle>Message Details</CardTitle>
            <CardDescription>Only online devices are available for sending.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="device">Sending Device</Label>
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
            <Button type="submit" disabled={sendSms.isPending || !deviceId || !recipient || !body}>
              {sendSms.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Send Message
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
