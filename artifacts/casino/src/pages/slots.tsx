import React, { useState } from "react";
import { useBalance } from "@/hooks/use-balance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dices, Diamond, Cherry, Bell } from "lucide-react";

const SYMBOLS = [
  { name: "7", display: "7", color: "text-red-500" },
  { name: "Diamond", icon: Diamond, color: "text-blue-500" },
  { name: "Bar", display: "BAR", color: "text-yellow-500" },
  { name: "Cherry", icon: Cherry, color: "text-red-600" },
  { name: "Bell", icon: Bell, color: "text-yellow-400" }
];

export default function Slots() {
  const { balance, deductBalance, addBalance } = useBalance();
  const [bet, setBet] = useState(10);
  const [reels, setReels] = useState([SYMBOLS[0], SYMBOLS[1], SYMBOLS[2]]);
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState("");
  const [winnings, setWinnings] = useState(0);

  const spin = () => {
    if (bet <= 0 || bet > balance) return;
    deductBalance(bet);
    setSpinning(true);
    setMessage("");
    setWinnings(0);

    // Fake spin animation duration
    setTimeout(() => {
      const r1 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      const r2 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      const r3 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      
      setReels([r1, r2, r3]);
      
      // Calculate payout
      let mult = 0;
      if (r1.name === r2.name && r2.name === r3.name) {
        if (r1.name === "7") mult = 50;
        else if (r1.name === "Bar") mult = 20;
        else if (r1.name === "Cherry") mult = 10;
        else mult = 5;
      } else if (r1.name === r2.name || r2.name === r3.name || r1.name === r3.name) {
        mult = 2; // 2 of any
      }

      if (mult > 0) {
        const won = bet * mult;
        addBalance(won);
        setWinnings(won);
        setMessage(`JACKPOT! Won $${won.toFixed(2)}`);
      } else {
        setMessage("Try again!");
      }
      
      setSpinning(false);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full flex flex-col md:flex-row gap-6">
      {/* Controls */}
      <div className="w-full md:w-80 flex flex-col gap-4 bg-card border border-border rounded-xl p-4 h-fit">
        <h2 className="font-bold text-lg text-foreground flex items-center gap-2">
          <Dices className="w-5 h-5 text-primary" /> SLOTS
        </h2>
        
        <div className="space-y-2">
          <Label>Bet Amount</Label>
          <div className="flex gap-2">
            <Input 
              type="number" 
              value={bet} 
              onChange={(e) => setBet(Number(e.target.value))}
              disabled={spinning}
              className="font-mono bg-background border-border"
            />
            <Button variant="outline" onClick={() => setBet(b => Math.floor(b / 2))} disabled={spinning}>1/2</Button>
            <Button variant="outline" onClick={() => setBet(b => b * 2)} disabled={spinning}>2x</Button>
          </div>
        </div>

        <Button 
          className="w-full h-12 text-lg font-bold mt-4" 
          onClick={spin}
          disabled={bet <= 0 || bet > balance || spinning}
        >
          {spinning ? "Spinning..." : "Spin"}
        </Button>
        
        <div className="mt-4 pt-4 border-t border-border">
          <h3 className="text-sm font-bold text-muted-foreground uppercase mb-2">Paytable</h3>
          <div className="text-sm space-y-1">
            <div className="flex justify-between"><span>Three 7s</span><span className="text-primary font-bold">50x</span></div>
            <div className="flex justify-between"><span>Three Bars</span><span className="text-primary font-bold">20x</span></div>
            <div className="flex justify-between"><span>Three Cherries</span><span className="text-primary font-bold">10x</span></div>
            <div className="flex justify-between"><span>Three Any</span><span className="text-primary font-bold">5x</span></div>
            <div className="flex justify-between"><span>Two Any</span><span className="text-primary font-bold">2x</span></div>
          </div>
        </div>
      </div>

      {/* Machine Area */}
      <div className="flex-1 bg-background border border-border rounded-xl p-8 relative flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-card border-[4px] border-border rounded-xl p-4 shadow-2xl">
          <div className="flex gap-4 bg-background p-4 rounded-lg border-2 border-black/50 shadow-inner">
            {reels.map((symbol, i) => (
              <div 
                key={i} 
                className="w-24 h-32 bg-white rounded flex items-center justify-center overflow-hidden border border-gray-300 relative shadow-inner"
              >
                {spinning ? (
                  <div className="absolute inset-0 bg-gradient-to-b from-white via-gray-200 to-white animate-pulse flex items-center justify-center text-4xl blur-[2px] font-black text-black">
                    ?
                  </div>
                ) : (
                  <div className={`text-6xl ${symbol.color} animate-in slide-in-from-top-4 flex items-center justify-center font-black`}>
                    {symbol.icon ? <symbol.icon size={64} className="fill-current" /> : symbol.display}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="h-16 mt-8 flex items-center justify-center">
          {message && (
            <div className={`text-2xl font-black uppercase tracking-widest animate-in zoom-in ${winnings > 0 ? "text-primary" : "text-muted-foreground"}`}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
