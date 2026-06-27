import React from "react";
import { useListPackages, useGetMyPackage } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Package as PackageIcon, ShieldAlert } from "lucide-react";

export default function Packages() {
  const { data: myPackage, isLoading: loadingMyPackage } = useGetMyPackage();
  const { data: packages, isLoading: loadingPackages } = useListPackages();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Packages & Billing</h1>
        <p className="text-muted-foreground mt-1">Manage your subscription and limits.</p>
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-4">Current Plan</h2>
        {loadingMyPackage ? (
          <div className="h-24 flex items-center justify-center border rounded-lg bg-card text-muted-foreground">Loading current plan...</div>
        ) : myPackage ? (
          <Card className={`border-2 ${myPackage.active ? "border-primary" : "border-destructive"}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <PackageIcon className="h-5 w-5 text-primary" />
                    {myPackage.packageName}
                  </CardTitle>
                  <CardDescription>Your current active subscription</CardDescription>
                </div>
                <Badge variant={myPackage.active ? "default" : "destructive"}>
                  {myPackage.active ? "Active" : "Expired"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Max Devices</div>
                  <div className="text-2xl font-bold">{myPackage.maxDevices}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Expires At</div>
                  <div className="text-lg font-medium">{new Date(myPackage.expiresAt).toLocaleDateString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center p-8 text-center">
              <ShieldAlert className="h-10 w-10 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No Active Plan</h3>
              <p className="text-muted-foreground mt-1 max-w-sm">You do not have an active package. Please subscribe to a plan to start managing devices.</p>
            </CardContent>
          </Card>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Available Packages</h2>
        {loadingPackages ? (
          <div className="h-40 flex items-center justify-center">Loading packages...</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages?.map((pkg) => (
              <Card key={pkg.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                  <div className="mt-2 flex items-baseline">
                    <span className="text-3xl font-bold">${pkg.price}</span>
                    <span className="text-muted-foreground ml-1">/ {pkg.durationDays} days</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <div className="text-sm font-medium">Up to {pkg.maxDevices} devices</div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {pkg.features?.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="h-4 w-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" variant={myPackage?.packageId === pkg.id ? "outline" : "default"} disabled={myPackage?.packageId === pkg.id}>
                    {myPackage?.packageId === pkg.id ? "Current Plan" : "Select Plan"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
