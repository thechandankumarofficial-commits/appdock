import React, { useState } from "react";
import { useGetDownloadLink } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download as DownloadIcon, Smartphone, ShieldCheck, Zap, Copy, Check, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Download() {
  const { data: info, isLoading } = useGetDownloadLink();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  function handleDownload() {
    if (!info?.downloadUrl) return;
    window.open(info.downloadUrl, "_blank");
  }

  async function handleCopyLink() {
    const url = info?.downloadUrl ?? window.location.origin;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "Link copied!", description: "Share this link to download AppDock on your device." });
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="text-center mt-8 mb-12">
        <div className="bg-primary/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Smartphone className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Get the AppDock Client</h1>
        <p className="text-xl text-muted-foreground mt-4 max-w-xl mx-auto">
          Install the AppDock client on your Android devices to connect them to this control panel.
        </p>
      </div>

      <Card className="border-2 border-primary/20 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-10 -mt-10" />
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl">Latest Version</CardTitle>
          {isLoading ? (
            <CardDescription>Fetching version info...</CardDescription>
          ) : (
            <CardDescription className="text-lg font-mono">{info?.version ?? "v1.02"}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 py-8">
          <div className="text-center space-y-4 w-full max-w-sm">
            <h3 className="font-semibold text-lg">Direct Download</h3>
            <p className="text-sm text-muted-foreground">
              Tap the button below to download the APK directly, or copy the link to share with your device.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                size="lg"
                className="text-base px-6 h-12"
                onClick={handleDownload}
                disabled={isLoading || !info?.downloadUrl}
              >
                <DownloadIcon className="w-5 h-5 mr-2" />
                Download APK
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-6 h-12"
                onClick={handleCopyLink}
                disabled={isLoading}
              >
                {copied ? (
                  <><Check className="w-4 h-4 mr-2 text-green-500" /> Copied!</>
                ) : (
                  <><Copy className="w-4 h-4 mr-2" /> Copy Link</>
                )}
              </Button>
            </div>

            {info?.downloadUrl && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg border text-xs text-muted-foreground font-mono break-all">
                <ExternalLink className="w-3 h-3 shrink-0" />
                <span>{info.downloadUrl}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <ShieldCheck className="w-5 h-5 mr-2 text-primary" />
              Installation Steps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal pl-5 space-y-3 text-sm">
              <li>Download the APK file to your Android device.</li>
              <li>Go to Settings &gt; Security on your device.</li>
              <li>Enable "Install from Unknown Sources" if prompted.</li>
              <li>Open the downloaded APK and tap "Install".</li>
              <li>Open AppDock and enter your User ID and PIN to link the device.</li>
            </ol>
            {info?.instructions && (
              <div className="mt-4 p-3 bg-muted rounded-md text-sm border-l-2 border-primary">
                {info.instructions}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Zap className="w-5 h-5 mr-2 text-primary" />
              Required Permissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              The AppDock client requires these permissions to function as a device management tool:
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="font-medium">SMS</span>
                <span className="text-muted-foreground text-xs bg-muted px-2 py-0.5 rounded">Read / Send</span>
              </li>
              <li className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="font-medium">Phone / Call Log</span>
                <span className="text-muted-foreground text-xs bg-muted px-2 py-0.5 rounded">Read / USSD</span>
              </li>
              <li className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="font-medium">Contacts</span>
                <span className="text-muted-foreground text-xs bg-muted px-2 py-0.5 rounded">Read</span>
              </li>
              <li className="flex justify-between items-center py-1">
                <span className="font-medium">Background Process</span>
                <span className="text-muted-foreground text-xs bg-muted px-2 py-0.5 rounded">Always On</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
