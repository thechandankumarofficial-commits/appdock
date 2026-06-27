import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Layout from "./pages/layout";

import Devices from "./pages/devices";
import DeviceDetail from "./pages/device-detail";

import SmsInbox from "./pages/sms-inbox";
import SmsSend from "./pages/sms-send";
import SmsBroadcast from "./pages/sms-broadcast";

import Forwarding from "./pages/forwarding";

import Ussd from "./pages/ussd";
import Logs from "./pages/logs";

import Packages from "./pages/packages";
import Telegram from "./pages/telegram";
import Download from "./pages/download";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, ...rest }: any) {
  const token = localStorage.getItem("appdock_token");

  if (!token) {
    return <Redirect to="/login" />;
  }

  return (
    <Layout>
      <Component {...rest} />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        {() => {
          const token = localStorage.getItem("appdock_token");
          return <Redirect to={token ? "/dashboard" : "/login"} />;
        }}
      </Route>
      <Route path="/login" component={Login} />
      
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      
      <Route path="/devices"><ProtectedRoute component={Devices} /></Route>
      <Route path="/devices/:deviceId"><ProtectedRoute component={DeviceDetail} /></Route>

      <Route path="/sms"><ProtectedRoute component={SmsInbox} /></Route>
      <Route path="/sms/send"><ProtectedRoute component={SmsSend} /></Route>
      <Route path="/sms/broadcast"><ProtectedRoute component={SmsBroadcast} /></Route>

      <Route path="/forwarding"><ProtectedRoute component={Forwarding} /></Route>

      <Route path="/commands/ussd"><ProtectedRoute component={Ussd} /></Route>
      <Route path="/commands/logs"><ProtectedRoute component={Logs} /></Route>

      <Route path="/packages"><ProtectedRoute component={Packages} /></Route>
      <Route path="/telegram"><ProtectedRoute component={Telegram} /></Route>
      <Route path="/download"><ProtectedRoute component={Download} /></Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
