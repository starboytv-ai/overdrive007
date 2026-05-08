import React, { useState, useEffect, useRef } from "react";
import { useBalance } from "@/hooks/use-balance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, Play } from "lucide-react";

export default function Crash() {
  const { balance, deductBalance, addBalance } = useBalance();
  const [gameState, setGameState] = useState<"idle" | "playing" | "crashed">("idle");
  const [bet, setBet] = useState(10);
  const [multiplier, setMultiplier] = useState(1);
  const [crashPoint, setCrashPoint] = useState(1);
  const [winnings, setWinnings] = useState(0);

  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>();

  const startCrash = () => {
    if (bet <= 0 || bet > balance) return;
    deductBalance(bet);
    
    // Generate crash point (exponential distribution to favor lower numbers)
    const e = 100;
    const point = Math.max(1, Math.floor(e / Math.max(1, Math.random() * e * 100)) / 100);
    // Adjust distribution for more realistic crash behavior (mostly crashes between 1 and 3, sometimes higher)
    const u = Math.random();
    const target = u < 0.05 ? 1.0 : (1 / (1 - u)); // 5% chance of instant crash at 1.0x

    setCrashPoint(target);
    setMultiplier(1);
    setGameState("playing");
    setWinnings(0);
    startTimeRef.current = performance.now();
    requestRef.current = requestAnimationFrame(updateMultiplier);
  };

  const updateMultiplier = (time: number) => {
    if (!startTimeRef.current) return;
    const elapsed = time - startTimeRef.current;
    
    // Curve function: slow start, fast later.
    // At t=0, mult=1. At t=5000, mult=~2.7. 
    const currentMult = Math.max(1, Math.pow(1.00006, elapsed));
    
    if (currentMult >= crashPoint) {
      setMultiplier(crashPoint);
      setGameState("crashed");
      cancelAnimationFrame(requestRef.current!);
    } else {
      setMultiplier(currentMult);
      requestRef.current = requestAnimationFrame(updateMultiplier);
    }
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const cashOut = () => {
    if (gameState !== "playing") return;
    const won = bet * multiplier;
    addBalance(won);
    setWinnings(won);
    setGameState("crashed"); // End game for player
    cancelAnimationFrame(requestRef.current!);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full flex flex-col md:flex-row gap-6">
      {/* Controls Sidebar */}
      <div className="w-full md:w-80 flex flex-col gap-4 bg-card border border-border rounded-xl p-4">
        <h2 className="font-bold text-lg text-foreground flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" /> CRASH
        </h2>
        
        <div className="space-y-2">
          <Label>Bet Amount</Label>
          <div className="flex gap-2">
            <Input 
              type="number" 
              value={bet} 
              onChange={(e) => setBet(Number(e.target.value))}
              disabled={gameState === "playing"}
              className="font-mono bg-background border-border"
            />
            <Button 
              variant="outline" 
              onClick={() => setBet(b => Math.floor(b / 2))}
              disabled={gameState === "playing"}
            >
              1/2
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setBet(b => b * 2)}
              disabled={gameState === "playing"}
            >
              2x
            </Button>
          </div>
        </div>

        {gameState === "idle" && (
          <Button 
            className="w-full h-12 text-lg font-bold shadow-[0_0_10px_rgba(0,255,65,0.2)]" 
            onClick={startCrash}
            disabled={bet <= 0 || bet > balance}
          >
            Bet
          </Button>
        )}
        {gameState === "playing" && (
          <Button 
            className="w-full h-12 text-lg font-bold" 
            variant="default"
            onClick={cashOut}
          >
            Cash Out at {multiplier.toFixed(2)}x
          </Button>
        )}
        {gameState === "crashed" && (
          <Button 
            className="w-full h-12 text-lg font-bold" 
            variant="secondary"
            onClick={() => setGameState("idle")}
          >
            Play Again
          </Button>
        )}
      </div>

      {/* Game Area */}
      <div className="flex-1 bg-background border border-border rounded-xl overflow-hidden relative flex flex-col min-h-[400px]">
        <div className="flex-1 flex items-center justify-center relative p-8">
          
          <div className={`text-center z-10 transition-transform ${gameState === 'playing' ? 'scale-110' : ''}`}>
            <h3 className={`text-6xl md:text-8xl font-black font-mono tracking-tighter ${gameState === 'crashed' && multiplier >= crashPoint && winnings === 0 ? 'text-destructive' : 'text-primary'}`}>
              {multiplier.toFixed(2)}x
            </h3>
            {gameState === "crashed" && multiplier >= crashPoint && winnings === 0 && (
              <div className="text-xl text-destructive font-bold mt-4 uppercase tracking-widest">Crashed!</div>
            )}
            {gameState === "crashed" && winnings > 0 && (
              <div className="text-xl text-primary font-bold mt-4 uppercase tracking-widest">You won ${winnings.toFixed(2)}!</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
