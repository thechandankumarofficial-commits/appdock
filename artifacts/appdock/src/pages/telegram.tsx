import React, { useState } from "react";
import { useGetTelegramStatus, useConnectTelegram, getGetTelegramStatusQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Bot, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Telegram() {
  const [token, setToken] = useState("");
  
  const { data: status, isLoading } = useGetTelegramStatus();
  const connectTelegram = useConnectTelegram();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    connectTelegram.mutate({
      data: { token }
    }, {
      onSuccess: () => {
        toast({ title: "Telegram bot connected successfully" });
        setToken("");
        queryClient.invalidateQueries({ queryKey: getGetTelegramStatusQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Failed to connect bot", description: err.message, variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return <div className="p-8">Loading Telegram status...</div>;
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Telegram Integration</h1>
        <p className="text-muted-foreground mt-1">Connect a bot to receive notifications and send commands.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Connection Status</CardTitle>
              <CardDescription>Current state of your Telegram bot integration.</CardDescription>
            </div>
            {status?.linked ? (
              <Badge className="bg-emerald-500 hover:bg-emerald-600"><CheckCircle2 className="w-3 h-3 mr-1" /> Connected</Badge>
            ) : (
              <Badge variant="secondary"><XCircle className="w-3 h-3 mr-1" /> Disconnected</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {status?.linked ? (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg flex items-start gap-4">
                <div className="bg-primary/20 p-2 rounded-full text-primary">
                  <Bot className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-medium text-lg">@{status.botUsername}</div>
                  <div className="text-sm text-muted-foreground">Bot is active and receiving commands.</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground border border-dashed rounded-lg p-6 text-center">
              No Telegram bot is currently connected to this account.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <form onSubmit={handleConnect}>
          <CardHeader>
            <CardTitle>{status?.linked ? "Update Bot Token" : "Connect Bot"}</CardTitle>
            <CardDescription>
              Create a bot with @BotFather on Telegram and enter its token here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="token">Bot Token</Label>
              <Input 
                id="token" 
                placeholder="123456789:ABCdefGHIjklMNOpqrSTUvwxYZ" 
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
                className="font-mono text-sm"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-1">How to get a token:</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>Open Telegram and search for <strong>@BotFather</strong></li>
                <li>Send the command <code className="bg-muted px-1 py-0.5 rounded">/newbot</code></li>
                <li>Follow the prompts to name your bot</li>
                <li>Copy the HTTP API token provided at the end</li>
              </ol>
            </div>
          </CardContent>
          <CardFooter className="border-t border-border pt-6">
            <Button type="submit" disabled={connectTelegram.isPending || !token}>
              {connectTelegram.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Bot className="w-4 h-4 mr-2" />}
              {status?.linked ? "Update Token" : "Connect Bot"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
