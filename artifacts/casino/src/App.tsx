import React from "react";
import { Layout } from "@/components/layout/layout";
import { Switch, Route } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

import AuthPage from "@/pages/auth";
import Home from "@/pages/home";
import Games from "@/pages/games";
import Crash from "@/pages/crash";
import Blackjack from "@/pages/blackjack";
import Mines from "@/pages/mines";
import Plinko from "@/pages/plinko";
import Roulette from "@/pages/roulette";
import Slots from "@/pages/slots";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/games" component={Games} />
      <Route path="/games/crash" component={Crash} />
      <Route path="/games/blackjack" component={Blackjack} />
      <Route path="/games/mines" component={Mines} />
      <Route path="/games/plinko" component={Plinko} />
      <Route path="/games/roulette" component={Roulette} />
      <Route path="/games/slots" component={Slots} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppInner() {
  const { session, logOut } = useAuth();

  if (!session) {
    return <AuthPage onAuth={() => {}} />;
  }

  return (
    <Layout session={session} onLogOut={logOut}>
      <Router />
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppInner />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
