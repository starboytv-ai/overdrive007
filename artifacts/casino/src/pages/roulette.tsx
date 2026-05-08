import React, { useState } from "react";
import { useBalance } from "@/hooks/use-balance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CircleDashed } from "lucide-react";

export default function Roulette() {
  const { balance, deductBalance, addBalance } = useBalance();
  const [bet, setBet] = useState(10);
  const [selectedBet, setSelectedBet] = useState<string | null>(null);
  const [gameState, setGameState] = useState<"idle" | "spinning" | "ended">("idle");
  const [result, setResult] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  const isRed = (num: number) => RED_NUMBERS.includes(num);

  const spin = () => {
    if (!selectedBet || bet <= 0 || bet > balance) return;
    deductBalance(bet);
    setGameState("spinning");
    setMessage("");

    // Simulate spin
    setTimeout(() => {
      const outcome = Math.floor(Math.random() * 37); // 0-36
      setResult(outcome);
      
      let won = 0;
      if (selectedBet === "red" && isRed(outcome) && outcome !== 0) won = bet * 2;
      else if (selectedBet === "black" && !isRed(outcome) && outcome !== 0) won = bet * 2;
      else if (selectedBet === "even" && outcome % 2 === 0 && outcome !== 0) won = bet * 2;
      else if (selectedBet === "odd" && outcome % 2 !== 0 && outcome !== 0) won = bet * 2;
      else if (selectedBet === outcome.toString()) won = bet * 36;

      if (won > 0) {
        addBalance(won);
        setMessage(`Won $${won.toFixed(2)}!`);
      } else {
        setMessage("Lost!");
      }
      
      setGameState("ended");
    }, 2000);
  };

  const renderNumberGrid = () => {
    const nums = Array.from({ length: 36 }, (_, i) => i + 1);
    return (
      <div className="grid grid-cols-12 gap-1 mb-4">
        {nums.map(n => (
          <button
            key={n}
            onClick={() => setSelectedBet(n.toString())}
            disabled={gameState === "spinning"}
            className={`p-2 font-bold text-center border transition-all
              ${isRed(n) ? "bg-red-500/20 text-red-500 border-red-500/50 hover:bg-red-500/40" : "bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700"}
              ${selectedBet === n.toString() ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}
            `}
          >
            {n}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full flex flex-col md:flex-row gap-6">
      {/* Controls */}
      <div className="w-full md:w-80 flex flex-col gap-4 bg-card border border-border rounded-xl p-4 h-fit">
        <h2 className="font-bold text-lg text-foreground flex items-center gap-2">
          <CircleDashed className="w-5 h-5 text-primary" /> ROULETTE
        </h2>
        
        <div className="space-y-2">
          <Label>Bet Amount</Label>
          <div className="flex gap-2">
            <Input 
              type="number" 
              value={bet} 
              onChange={(e) => setBet(Number(e.target.value))}
              disabled={gameState === "spinning"}
              className="font-mono bg-background border-border"
            />
            <Button variant="outline" onClick={() => setBet(b => Math.floor(b / 2))} disabled={gameState === "spinning"}>1/2</Button>
            <Button variant="outline" onClick={() => setBet(b => b * 2)} disabled={gameState === "spinning"}>2x</Button>
          </div>
        </div>

        <div className="pt-2">
          <Label className="mb-2 block">Selected Bet</Label>
          <div className="p-3 bg-background border border-border rounded font-bold uppercase text-primary text-center">
            {selectedBet || "None"}
          </div>
        </div>

        <Button 
          className="w-full h-12 text-lg font-bold mt-4" 
          onClick={spin}
          disabled={!selectedBet || bet <= 0 || bet > balance || gameState === "spinning"}
        >
          {gameState === "spinning" ? "Spinning..." : "Spin"}
        </Button>
      </div>

      {/* Board */}
      <div className="flex-1 flex flex-col gap-6">
        <div className="bg-card border border-border rounded-xl p-6 flex items-center justify-center min-h-[200px]">
          {gameState === "spinning" ? (
            <CircleDashed className="w-24 h-24 text-primary animate-spin" />
          ) : result !== null ? (
            <div className="text-center">
              <div className={`text-6xl font-black mb-2 ${result === 0 ? "text-primary" : isRed(result) ? "text-red-500" : "text-white"}`}>
                {result}
              </div>
              <div className="text-xl font-bold text-foreground">{message}</div>
            </div>
          ) : (
            <div className="text-muted-foreground text-xl">Place a bet and spin</div>
          )}
        </div>

        <div className="bg-background border border-border rounded-xl p-6 overflow-x-auto">
          <div className="min-w-[600px]">
            <div className="flex gap-1 mb-1">
              <button 
                onClick={() => setSelectedBet("0")}
                disabled={gameState === "spinning"}
                className={`p-2 font-bold text-center border bg-primary/20 text-primary border-primary hover:bg-primary/40 flex-1
                  ${selectedBet === "0" ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}
                `}
              >
                0
              </button>
            </div>
            
            {renderNumberGrid()}
            
            <div className="flex gap-2">
              <button 
                onClick={() => setSelectedBet("red")}
                disabled={gameState === "spinning"}
                className={`flex-1 p-3 font-bold bg-red-500/20 text-red-500 border border-red-500/50 hover:bg-red-500/40 rounded
                  ${selectedBet === "red" ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}
                `}
              >
                RED
              </button>
              <button 
                onClick={() => setSelectedBet("black")}
                disabled={gameState === "spinning"}
                className={`flex-1 p-3 font-bold bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 rounded
                  ${selectedBet === "black" ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}
                `}
              >
                BLACK
              </button>
              <button 
                onClick={() => setSelectedBet("even")}
                disabled={gameState === "spinning"}
                className={`flex-1 p-3 font-bold bg-card text-foreground border border-border hover:bg-secondary rounded
                  ${selectedBet === "even" ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}
                `}
              >
                EVEN
              </button>
              <button 
                onClick={() => setSelectedBet("odd")}
                disabled={gameState === "spinning"}
                className={`flex-1 p-3 font-bold bg-card text-foreground border border-border hover:bg-secondary rounded
                  ${selectedBet === "odd" ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}
                `}
              >
                ODD
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
