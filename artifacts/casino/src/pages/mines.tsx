import React, { useState } from "react";
import { useBalance } from "@/hooks/use-balance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Bomb, Diamond } from "lucide-react";

export default function Mines() {
  const { balance, deductBalance, addBalance } = useBalance();
  const [gameState, setGameState] = useState<"idle" | "playing" | "ended">("idle");
  const [bet, setBet] = useState(10);
  const [minesCount, setMinesCount] = useState(3);
  
  const [grid, setGrid] = useState<{ isMine: boolean; revealed: boolean }[]>(Array(25).fill({ isMine: false, revealed: false }));
  const [safeRevealed, setSafeRevealed] = useState(0);
  const [winnings, setWinnings] = useState(0);
  const [message, setMessage] = useState("");

  const startGame = () => {
    if (bet <= 0 || bet > balance) return;
    deductBalance(bet);
    
    // Generate mines
    const newGrid = Array(25).fill({ isMine: false, revealed: false });
    let placed = 0;
    while (placed < minesCount) {
      const idx = Math.floor(Math.random() * 25);
      if (!newGrid[idx].isMine) {
        newGrid[idx] = { isMine: true, revealed: false };
        placed++;
      }
    }
    
    setGrid(newGrid);
    setSafeRevealed(0);
    setGameState("playing");
    setMessage("");
    setWinnings(0);
  };

  const getMultiplier = (revealed: number, mines: number) => {
    // Math to calculate multiplier based on combinations
    // Simplified multiplier progression for demo
    if (revealed === 0) return 1;
    const base = 1 + (mines / 25);
    return Math.pow(base, revealed);
  };

  const handleTileClick = (index: number) => {
    if (gameState !== "playing" || grid[index].revealed) return;

    const newGrid = [...grid];
    newGrid[index] = { ...newGrid[index], revealed: true };
    setGrid(newGrid);

    if (newGrid[index].isMine) {
      // Boom!
      setGameState("ended");
      setMessage("Boom! You lost your bet.");
      
      // Reveal all mines
      setGrid(newGrid.map(tile => ({ ...tile, revealed: true })));
    } else {
      const newRevealed = safeRevealed + 1;
      setSafeRevealed(newRevealed);
      
      if (newRevealed === 25 - minesCount) {
        // Won all safe tiles
        setGameState("ended");
        const mult = getMultiplier(newRevealed, minesCount);
        const won = bet * mult;
        addBalance(won);
        setWinnings(won);
        setMessage(`You cleared the board and won $${won.toFixed(2)}!`);
      }
    }
  };

  const cashOut = () => {
    if (gameState !== "playing" || safeRevealed === 0) return;
    
    const mult = getMultiplier(safeRevealed, minesCount);
    const won = bet * mult;
    addBalance(won);
    setWinnings(won);
    setGameState("ended");
    setMessage(`Cashed out $${won.toFixed(2)} at ${mult.toFixed(2)}x`);
    
    // Reveal rest
    setGrid(grid.map(tile => ({ ...tile, revealed: true })));
  };

  const currentMultiplier = getMultiplier(safeRevealed, minesCount);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full flex flex-col md:flex-row gap-6">
      {/* Controls */}
      <div className="w-full md:w-80 flex flex-col gap-4 bg-card border border-border rounded-xl p-4">
        <h2 className="font-bold text-lg text-foreground flex items-center gap-2">
          <Bomb className="w-5 h-5 text-primary" /> MINES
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
            <Button variant="outline" onClick={() => setBet(b => Math.floor(b / 2))} disabled={gameState === "playing"}>1/2</Button>
            <Button variant="outline" onClick={() => setBet(b => b * 2)} disabled={gameState === "playing"}>2x</Button>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <Label className="flex justify-between">
            <span>Mines</span>
            <span>{minesCount}</span>
          </Label>
          <Slider 
            value={[minesCount]} 
            onValueChange={(vals) => setMinesCount(vals[0])} 
            max={24} 
            min={1} 
            step={1}
            disabled={gameState === "playing"}
          />
        </div>

        {gameState !== "playing" && (
          <Button 
            className="w-full h-12 text-lg font-bold mt-4" 
            onClick={startGame}
            disabled={bet <= 0 || bet > balance}
          >
            Bet
          </Button>
        )}
        
        {gameState === "playing" && (
          <Button 
            className="w-full h-12 text-lg font-bold mt-4" 
            onClick={cashOut}
            disabled={safeRevealed === 0}
          >
            Cash Out at {currentMultiplier.toFixed(2)}x
          </Button>
        )}
      </div>

      {/* Grid */}
      <div className="flex-1 bg-background border border-border rounded-xl p-8 relative flex flex-col items-center justify-center min-h-[400px]">
        {message && (
          <div className="absolute top-4 text-center w-full font-bold text-lg text-primary animate-in fade-in">
            {message}
          </div>
        )}
        
        <div className="grid grid-cols-5 gap-2 w-full max-w-[400px] aspect-square mx-auto">
          {grid.map((tile, i) => (
            <button
              key={i}
              className={`rounded-lg w-full h-full flex items-center justify-center transition-all ${
                !tile.revealed 
                  ? "bg-card hover:bg-secondary border-b-4 border-border cursor-pointer active:border-b-0 active:translate-y-1" 
                  : tile.isMine 
                    ? "bg-destructive/20 border border-destructive" 
                    : "bg-primary/20 border border-primary"
              }`}
              onClick={() => handleTileClick(i)}
              disabled={gameState !== "playing" || tile.revealed}
            >
              {tile.revealed && tile.isMine && <Bomb className="w-8 h-8 text-destructive animate-in zoom-in" />}
              {tile.revealed && !tile.isMine && <Diamond className="w-8 h-8 text-primary animate-in zoom-in" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
