import React from "react";
import { Link, useLocation } from "wouter";
import { useBalance } from "@/hooks/use-balance";
import { Session } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { RefreshCcw, Wallet, LogOut, User, Trophy, Gift } from "lucide-react";

interface NavbarProps {
  session: Session;
  onLogOut: () => void;
}

function spinKey(username: string) {
  return `fakecasino_last_spin_${username}`;
}

function hasSpunToday(username: string): boolean {
  const raw = localStorage.getItem(spinKey(username));
  if (!raw) return false;
  const lastDate = new Date(Number(raw));
  const now = new Date();
  return (
    now.getFullYear() === lastDate.getFullYear() &&
    now.getMonth() === lastDate.getMonth() &&
    now.getDate() === lastDate.getDate()
  );
}

export function Navbar({ session, onLogOut }: NavbarProps) {
  const [location] = useLocation();
  const { balance, resetBalance } = useBalance();
  const spunToday = hasSpunToday(session.username);

  return (
    <nav className="border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container flex h-16 items-center max-w-7xl mx-auto px-4">
        <div className="mr-4 flex items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="font-black text-xl tracking-tight text-primary">FAKECASINO</span>
          </Link>
          <div className="flex gap-5 md:gap-8">
            <Link
              href="/"
              className={`transition-colors hover:text-primary text-sm ${location === "/" ? "text-primary font-medium" : "text-muted-foreground"}`}
            >
              Home
            </Link>
            <Link
              href="/games"
              className={`transition-colors hover:text-primary text-sm ${location.startsWith("/games") ? "text-primary font-medium" : "text-muted-foreground"}`}
            >
              Games
            </Link>
            <Link
              href="/leaderboard"
              className={`flex items-center gap-1.5 transition-colors hover:text-primary text-sm ${location === "/leaderboard" ? "text-primary font-medium" : "text-muted-foreground"}`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Leaderboard
            </Link>
            <Link
              href="/daily-spin"
              className={`flex items-center gap-1.5 transition-colors hover:text-primary text-sm relative ${location === "/daily-spin" ? "text-primary font-medium" : "text-muted-foreground"}`}
              data-testid="link-daily-spin"
            >
              <Gift className="w-3.5 h-3.5" />
              Daily Spin
              {!spunToday && (
                <span className="absolute -top-1.5 -right-2.5 w-2 h-2 rounded-full bg-primary shadow-[0_0_6px_rgba(0,255,65,0.8)]" />
              )}
            </Link>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-3">
          <div className="flex items-center gap-2 bg-secondary/50 border border-border px-4 py-2 rounded-full shadow-inner">
            <Wallet className="h-4 w-4 text-primary" />
            <span className="font-mono font-bold text-lg tracking-tight text-primary" data-testid="text-balance">
              ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={resetBalance}
            className="rounded-full hover:text-primary hover:border-primary transition-colors"
            title="Reset Balance"
            data-testid="button-reset-balance"
          >
            <RefreshCcw className="h-4 w-4" />
          </Button>

          <div
            className="hidden sm:flex items-center gap-2 text-sm border border-border/50 rounded-full px-3 py-1.5"
            data-testid="text-username"
          >
            <User className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium text-foreground">{session.username}</span>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={onLogOut}
            className="rounded-full hover:text-red-400 hover:border-red-400/50 transition-colors"
            title="Log Out"
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
