import React from "react";
import { Navbar } from "./navbar";
import { Session } from "@/context/auth-context";

interface LayoutProps {
  children: React.ReactNode;
  session: Session;
  onLogOut: () => void;
}

export function Layout({ children, session, onLogOut }: LayoutProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-black dark text-foreground">
      <Navbar session={session} onLogOut={onLogOut} />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="py-6 md:px-8 md:py-0 border-t border-border/50">
        <div className="container max-w-7xl mx-auto flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built for fun. No real money involved.
          </p>
        </div>
      </footer>
    </div>
  );
}
