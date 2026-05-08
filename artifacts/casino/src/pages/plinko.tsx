import React, { useState } from "react";
import { useBalance } from "@/hooks/use-balance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowDownCircle } from "lucide-react";
import { motion } from "framer-motion";

const MULTIPLIERS = [10, 5, 2, 1, 0.5, 1, 2, 5, 10];
const ROWS = 8;

export default function Plinko() {
  const { balance, deductBalance, addBalance } = useBalance();
  const [bet, setBet] = useState(10);
  const [balls, setBalls] = useState<any[]>([]);

  const dropBall = () => {
    if (bet <= 0 || bet > balance) return;
    deductBalance(bet);

    // Simulate path
    let position = 0; // Starts at 0 (center)
    for (let i = 0; i < ROWS; i++) {
      position += Math.random() > 0.5 ? 0.5 : -0.5;
    }
    
    // Map position to multiplier index (0 to 8)
    const normalizedPos = Math.round(position + 4);
    const clampedPos = Math.max(0, Math.min(8, normalizedPos));
    
    const mult = MULTIPLIERS[clampedPos];
    const newBall = { id: Date.now(), pathEnd: clampedPos, mult, bet, animating: true };
    setBalls((prev) => [...prev, newBall]);

    // In a real implementation we would animate the path. Here we animate it falling straight to the slot for simplicity,
    // with a timeout to add the balance.
    setTimeout(() => {
      addBalance(bet * mult);
      setBalls((prev) => prev.map(b => b.id === newBall.id ? { ...b, animating: false } : b));
    }, 1000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full flex flex-col md:flex-row gap-6">
      {/* Controls */}
      <div className="w-full md:w-80 flex flex-col gap-4 bg-card border border-border rounded-xl p-4 h-fit">
        <h2 className="font-bold text-lg text-foreground flex items-center gap-2">
          <ArrowDownCircle className="w-5 h-5 text-primary" /> PLINKO
        </h2>
        
        <div className="space-y-2">
          <Label>Bet Amount</Label>
          <div className="flex gap-2">
            <Input 
              type="number" 
              value={bet} 
              onChange={(e) => setBet(Number(e.target.value))}
              className="font-mono bg-background border-border"
            />
            <Button variant="outline" onClick={() => setBet(b => Math.floor(b / 2))}>1/2</Button>
            <Button variant="outline" onClick={() => setBet(b => b * 2)}>2x</Button>
          </div>
        </div>

        <Button 
          className="w-full h-12 text-lg font-bold mt-4" 
          onClick={dropBall}
          disabled={bet <= 0 || bet > balance}
        >
          Drop
        </Button>
      </div>

      {/* Board */}
      <div className="flex-1 bg-background border border-border rounded-xl p-8 relative flex flex-col items-center justify-center overflow-hidden min-h-[500px]">
        {/* Pegs rendering - decorative */}
        <div className="flex flex-col items-center gap-6 mt-12 w-full max-w-[500px]">
          {Array.from({ length: ROWS }).map((_, r) => (
            <div key={r} className="flex gap-8 justify-center">
              {Array.from({ length: r + 3 }).map((_, c) => (
                <div key={c} className="w-3 h-3 rounded-full bg-border shadow-[0_0_5px_rgba(255,255,255,0.1)]" />
              ))}
            </div>
          ))}
          
          {/* Multiplier slots */}
          <div className="flex w-full justify-between gap-1 mt-4">
            {MULTIPLIERS.map((m, i) => (
              <div 
                key={i} 
                className={`flex-1 py-3 rounded-md flex justify-center items-center font-bold text-sm
                  ${m >= 5 ? 'bg-destructive/20 text-destructive border border-destructive/50' : 
                    m > 1 ? 'bg-primary/20 text-primary border border-primary/50' : 
                    'bg-card text-muted-foreground border border-border'}
                `}
              >
                {m}x
              </div>
            ))}
          </div>
        </div>

        {/* Falling balls - simplified animation */}
        {balls.filter(b => b.animating).map(b => (
          <motion.div
            key={b.id}
            initial={{ top: 20, x: "-50%", left: "50%" }}
            animate={{ top: "85%", left: `${(b.pathEnd / 8) * 100}%` }}
            transition={{ duration: 1, ease: "easeIn" }}
            className="absolute w-5 h-5 bg-primary rounded-full shadow-[0_0_10px_rgba(0,255,65,0.8)] z-10"
          />
        ))}

        {/* Results log */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          {balls.filter(b => !b.animating).slice(-5).reverse().map(b => (
            <div key={b.id} className="bg-card border border-border px-3 py-1 rounded text-sm font-bold flex gap-2">
              <span className="text-muted-foreground">${b.bet}</span>
              <span className={b.mult >= 2 ? "text-primary" : "text-muted-foreground"}>{b.mult}x</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
