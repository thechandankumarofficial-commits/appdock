import React, { useState } from "react";
import { useGetDownloadLink } from "@workspace/api-client-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download as DownloadIcon, Smartphone, ShieldCheck, Zap, Copy, Check, Settings2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

async function saveApkSettings(body: { downloadUrl: string; version: string }) {
  const token = localStorage.getItem("appdock_token");
  const res = await fetch("/api/settings/apk", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to save settings");
  return res.json();
}

export default function Download() {
  const qc = useQueryClient();
  const { data: info, isLoading } = useGetDownloadLink();
  const { toast } = useToast();

  const [copied, setCopied] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [draftUrl, setDraftUrl] = useState("");
  const [draftVersion, setDraftVersion] = useState("");

  const saveMutation = useMutation({
    mutationFn: saveApkSettings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/download/link"] });
      toast({ title: "Saved!", description: "APK download link updated." });
      setShowAdmin(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Could not save settings.", variant: "destructive" });
    },
  });

  function handleDownload() {
    if (!info?.downloadUrl) {
      toast({
        title: "No download link set",
        description: "Ask your admin to set the APK download URL in the admin panel below.",
        variant: "destructive",
      });
      setShowAdmin(true);
      return;
    }
    window.open(info.downloadUrl, "_blank");
  }

  async function handleCopyLink() {
    const url = info?.downloadUrl;
    if (!url) {
      toast({ title: "No link set", description: "Set a download URL in the admin panel first.", variant: "destructive" });
      setShowAdmin(true);
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "Link copied!", description: "Paste this link on your device to download AppDock." });
    setTimeout(() => setCopied(false), 2000);
  }

  function openAdmin() {
    setDraftUrl(info?.downloadUrl ?? "");
    setDraftVersion(info?.version ?? "v1.02");
    setShowAdmin(true);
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
          <CardDescription className="text-lg font-mono">
            {isLoading ? "Loading..." : (info?.version ?? "v1.02")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 py-8">
          <div className="text-center space-y-4 w-full max-w-sm">
            <h3 className="font-semibold text-lg">Direct Download</h3>
            <p className="text-sm text-muted-foreground">
              Tap "Download APK" to get the file, or copy the link to open it on your Android device.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="text-base px-6 h-12" onClick={handleDownload} disabled={isLoading}>
                <DownloadIcon className="w-5 h-5 mr-2" />
                Download APK
              </Button>
              <Button size="lg" variant="outline" className="text-base px-6 h-12" onClick={handleCopyLink} disabled={isLoading}>
                {copied ? (
                  <><Check className="w-4 h-4 mr-2 text-green-500" />Copied!</>
                ) : (
                  <><Copy className="w-4 h-4 mr-2" />Copy Link</>
                )}
              </Button>
            </div>

            {info?.downloadUrl ? (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg border text-xs text-muted-foreground font-mono break-all text-left">
                <span className="truncate">{info.downloadUrl}</span>
              </div>
            ) : (
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-xs text-yellow-600 dark:text-yellow-400">
                No download link set yet. Use the Admin panel below to add one.
              </div>
            )}

            <button
              onClick={openAdmin}
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 flex items-center gap-1 mx-auto"
            >
              <Settings2 className="w-3 h-3" />
              Admin: set download URL
            </button>
          </div>
        </CardContent>
      </Card>

      {showAdmin && (
        <Card className="border border-yellow-500/30 bg-yellow-500/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Settings2 className="w-5 h-5" />
              Admin — APK Download Settings
            </CardTitle>
            <CardDescription>
              Paste a direct APK link (Google Drive direct download, Telegram file link, GitHub release, etc.)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label>Download URL</Label>
              <Input
                placeholder="https://drive.google.com/uc?export=download&id=..."
                value={draftUrl}
                onChange={e => setDraftUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Must be a direct-download link ending in .apk or a redirect to one.</p>
            </div>
            <div className="space-y-1">
              <Label>Version label</Label>
              <Input
                placeholder="v1.02"
                value={draftVersion}
                onChange={e => setDraftVersion(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => saveMutation.mutate({ downloadUrl: draftUrl, version: draftVersion })}
                disabled={saveMutation.isPending || !draftUrl.trim()}
              >
                <Save className="w-4 h-4 mr-2" />
                {saveMutation.isPending ? "Saving..." : "Save"}
              </Button>
              <Button variant="ghost" onClick={() => setShowAdmin(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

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
