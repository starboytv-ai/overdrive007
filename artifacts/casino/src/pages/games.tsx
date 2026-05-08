import React from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Spade, Bomb, ArrowDownCircle, TrendingUp, CircleDashed, Dices } from "lucide-react";

const GAMES = [
  { id: "crash", name: "CRASH", icon: TrendingUp, color: "text-red-500", bg: "bg-red-500/10" },
  { id: "mines", name: "MINES", icon: Bomb, color: "text-orange-500", bg: "bg-orange-500/10" },
  { id: "plinko", name: "PLINKO", icon: ArrowDownCircle, color: "text-pink-500", bg: "bg-pink-500/10" },
  { id: "blackjack", name: "BLACKJACK", icon: Spade, color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: "roulette", name: "ROULETTE", icon: CircleDashed, color: "text-green-500", bg: "bg-green-500/10" },
  { id: "slots", name: "SLOTS", icon: Dices, color: "text-yellow-500", bg: "bg-yellow-500/10" },
];

export default function Games() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black tracking-tight text-foreground">ALL GAMES</h1>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {GAMES.map((game) => (
          <Link key={game.id} href={`/games/${game.id}`}>
            <Card className="group cursor-pointer hover:border-primary transition-colors bg-card border-border overflow-hidden h-full flex flex-col">
              <CardContent className="p-0 flex flex-col items-center justify-center flex-1 h-40 md:h-52 relative">
                <div className={`absolute inset-0 ${game.bg} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <game.icon className={`w-16 h-16 md:w-20 md:h-20 ${game.color} mb-4 transition-transform group-hover:scale-110`} />
                <span className="font-bold text-lg tracking-widest text-foreground">{game.name}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
