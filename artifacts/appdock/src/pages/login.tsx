import React, { useState } from "react";
import { useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [userId, setUserId] = useState("");
  const [pin, setPin] = useState("");

  const loginMutation = useLogin();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ data: { userId, pin } }, {
      onSuccess: (data) => {
        localStorage.setItem("appdock_token", data.token);
        toast({ title: "Logged in successfully" });
        setLocation("/dashboard");
      },
      onError: (err) => {
        toast({ title: "Login failed", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 p-4">
      <Card className="w-full max-w-sm border-zinc-800 bg-zinc-900 text-zinc-50 shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto bg-blue-600 text-white w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold">
            AD
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl font-bold tracking-tight">AppDock</CardTitle>
            <CardDescription className="text-zinc-400">Mission-critical device management</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userId" className="text-zinc-300">USER ID</Label>
              <Input 
                id="userId" 
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="operator_01" 
                className="bg-zinc-950 border-zinc-800 focus-visible:ring-blue-600 text-zinc-100"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pin" className="text-zinc-300">SECURITY PIN</Label>
              <Input 
                id="pin" 
                type="password" 
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••" 
                className="bg-zinc-950 border-zinc-800 focus-visible:ring-blue-600 text-zinc-100"
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white mt-6"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Sign In to AppDock
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t border-zinc-800 pt-4 mt-2">
          <p className="text-xs text-zinc-500 font-mono">Encrypted Session • v1.02</p>
        </CardFooter>
      </Card>
    </div>
  );
}
