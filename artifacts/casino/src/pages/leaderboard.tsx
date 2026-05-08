import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { apiGetLeaderboard, type LeaderboardEntry } from "@/lib/api";
import { Trophy, Medal, Crown, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const RANK_STYLES = [
  { bg: "bg-yellow-500/10 border-yellow-500/40", text: "text-yellow-400", icon: Crown, label: "1st" },
  { bg: "bg-gray-400/10 border-gray-400/40", text: "text-gray-300", icon: Medal, label: "2nd" },
  { bg: "bg-orange-600/10 border-orange-600/40", text: "text-orange-400", icon: Trophy, label: "3rd" },
];

export default function Leaderboard() {
  const { session } = useAuth();
  const [players, setPlayers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiGetLeaderboard();
      setPlayers(data);
      setLastUpdated(new Date());
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, []);

  const top3 = players.slice(0, 3);
  const rest = players.slice(3);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 w-full">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black tracking-tight text-foreground mb-2">
          LEADER<span className="text-primary">BOARD</span>
        </h1>
        <div className="flex items-center justify-center gap-3">
          <p className="text-muted-foreground text-sm">Rankings by current balance — updates live</p>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-primary"
            onClick={load}
            disabled={loading}
            title="Refresh"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
        {lastUpdated && (
          <p className="text-xs text-muted-foreground/60 mt-1">
            Last updated {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </div>

      {loading && players.length === 0 && (
        <div className="text-center text-muted-foreground py-20">
          <RefreshCcw className="w-6 h-6 animate-spin mx-auto mb-3 text-primary/50" />
          Loading rankings…
        </div>
      )}

      {!loading && players.length === 0 && (
        <div className="text-center text-muted-foreground py-20">
          No players yet. Start playing to appear here.
        </div>
      )}

      {top3.length > 0 && (
        <div className="flex flex-col gap-3 mb-6">
          {top3.map((player, i) => {
            const style = RANK_STYLES[i];
            const Icon = style.icon;
            const isMe = player.username === session?.username;
            return (
              <div
                key={player.username}
                data-testid={`leaderboard-row-${i + 1}`}
                className={`flex items-center gap-4 border rounded-xl px-6 py-4 ${style.bg} ${isMe ? "ring-1 ring-primary/50" : ""}`}
              >
                <div className={`flex items-center justify-center w-10 h-10 rounded-full bg-black/40 ${style.text}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-black uppercase tracking-widest ${style.text}`}>{style.label}</span>
                    {isMe && (
                      <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 border border-primary/30 rounded px-1.5 py-0.5">
                        You
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-lg text-foreground truncate">{player.username}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono font-black text-xl text-primary">
                    ${player.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <div className="flex flex-col gap-2">
          {rest.map((player, i) => {
            const rank = i + 4;
            const isMe = player.username === session?.username;
            return (
              <div
                key={player.username}
                data-testid={`leaderboard-row-${rank}`}
                className={`flex items-center gap-4 border border-border/50 rounded-xl px-6 py-3 bg-card/30 ${isMe ? "ring-1 ring-primary/40 border-primary/30" : ""}`}
              >
                <div className="w-10 text-center">
                  <span className="text-muted-foreground font-bold text-sm">#{rank}</span>
                </div>
                <div className="flex-1 min-w-0 flex items-center gap-2">
                  <span className="font-medium text-foreground truncate">{player.username}</span>
                  {isMe && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 border border-primary/30 rounded px-1.5 py-0.5 shrink-0">
                      You
                    </span>
                  )}
                </div>
                <div className="font-mono font-bold text-primary shrink-0">
                  ${player.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
