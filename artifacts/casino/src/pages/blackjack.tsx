import React, { useState } from "react";
import { useBalance } from "@/hooks/use-balance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spade, Heart, Diamond, Club } from "lucide-react";

type Card = { suit: string; value: string; numValue: number };

const SUITS = ["hearts", "diamonds", "clubs", "spades"];
const VALUES = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

function getDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const value of VALUES) {
      let numValue = parseInt(value);
      if (["J", "Q", "K"].includes(value)) numValue = 10;
      if (value === "A") numValue = 11;
      deck.push({ suit, value, numValue });
    }
  }
  return deck.sort(() => Math.random() - 0.5);
}

function calculateHandValue(hand: Card[]): number {
  let value = 0;
  let aces = 0;
  for (const card of hand) {
    if (card.value === "A") aces++;
    value += card.numValue;
  }
  while (value > 21 && aces > 0) {
    value -= 10;
    aces--;
  }
  return value;
}

export default function Blackjack() {
  const { balance, deductBalance, addBalance } = useBalance();
  const [gameState, setGameState] = useState<"idle" | "playing" | "dealerTurn" | "ended">("idle");
  const [bet, setBet] = useState(10);
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [message, setMessage] = useState("");

  const startGame = () => {
    if (bet <= 0 || bet > balance) return;
    deductBalance(bet);
    const newDeck = getDeck();
    setPlayerHand([newDeck[0], newDeck[2]]);
    setDealerHand([newDeck[1], newDeck[3]]);
    setDeck(newDeck.slice(4));
    setGameState("playing");
    setMessage("");

    // Check instant blackjack
    const pValue = calculateHandValue([newDeck[0], newDeck[2]]);
    if (pValue === 21) {
      handleEndGame([newDeck[0], newDeck[2]], [newDeck[1], newDeck[3]], true);
    }
  };

  const hit = () => {
    const card = deck[0];
    const newHand = [...playerHand, card];
    setPlayerHand(newHand);
    setDeck(deck.slice(1));

    if (calculateHandValue(newHand) > 21) {
      handleEndGame(newHand, dealerHand);
    }
  };

  const stand = () => {
    setGameState("dealerTurn");
    let currentDealerHand = [...dealerHand];
    let currentDeck = [...deck];
    
    // Simulate dealer drawing immediately (since we have no complex animations yet)
    while (calculateHandValue(currentDealerHand) < 17) {
      currentDealerHand.push(currentDeck[0]);
      currentDeck = currentDeck.slice(1);
    }
    
    setDealerHand(currentDealerHand);
    handleEndGame(playerHand, currentDealerHand);
  };

  const handleEndGame = (pHand: Card[], dHand: Card[], isBlackjack = false) => {
    setGameState("ended");
    const pValue = calculateHandValue(pHand);
    const dValue = calculateHandValue(dHand);

    if (pValue > 21) {
      setMessage("Bust! You lose.");
    } else if (isBlackjack) {
      // Dealer blackjack check
      if (calculateHandValue(dHand) === 21) {
        addBalance(bet); // Push
        setMessage("Push! Both have Blackjack.");
      } else {
        addBalance(bet * 2.5); // Blackjack pays 3:2
        setMessage("Blackjack! You won!");
      }
    } else if (dValue > 21) {
      addBalance(bet * 2);
      setMessage("Dealer bust! You win!");
    } else if (pValue > dValue) {
      addBalance(bet * 2);
      setMessage("You win!");
    } else if (pValue < dValue) {
      setMessage("Dealer wins!");
    } else {
      addBalance(bet); // Push
      setMessage("Push! It's a tie.");
    }
  };

  const PlayingCard = ({ card, hidden }: { card?: Card; hidden?: boolean }) => {
    if (hidden || !card) return <div className="w-20 h-28 bg-primary/20 border-2 border-primary/50 rounded-lg" />;
    const isRed = card.suit === "hearts" || card.suit === "diamonds";
    
    const SuitIcon = card.suit === "hearts" ? Heart : 
                     card.suit === "diamonds" ? Diamond : 
                     card.suit === "clubs" ? Club : Spade;

    return (
      <div className="w-20 h-28 bg-white border border-gray-300 rounded-lg flex flex-col items-center justify-center relative p-2 shadow-md">
        <span className={`text-xl font-bold absolute top-1 left-2 ${isRed ? "text-red-500" : "text-black"}`}>{card.value}</span>
        <SuitIcon className={`w-8 h-8 ${isRed ? "text-red-500" : "text-black"} fill-current`} />
        <span className={`text-xl font-bold absolute bottom-1 right-2 rotate-180 ${isRed ? "text-red-500" : "text-black"}`}>{card.value}</span>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full flex flex-col md:flex-row gap-6">
      {/* Controls Sidebar */}
      <div className="w-full md:w-80 flex flex-col gap-4 bg-card border border-border rounded-xl p-4">
        <h2 className="font-bold text-lg text-foreground flex items-center gap-2">
          <Spade className="w-5 h-5 text-primary" /> BLACKJACK
        </h2>
        
        <div className="space-y-2">
          <Label>Bet Amount</Label>
          <div className="flex gap-2">
            <Input 
              type="number" 
              value={bet} 
              onChange={(e) => setBet(Number(e.target.value))}
              disabled={gameState !== "idle" && gameState !== "ended"}
              className="font-mono bg-background border-border"
            />
            <Button 
              variant="outline" 
              onClick={() => setBet(b => Math.floor(b / 2))}
              disabled={gameState !== "idle" && gameState !== "ended"}
            >
              1/2
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setBet(b => b * 2)}
              disabled={gameState !== "idle" && gameState !== "ended"}
            >
              2x
            </Button>
          </div>
        </div>

        {(gameState === "idle" || gameState === "ended") && (
          <Button 
            className="w-full h-12 text-lg font-bold" 
            onClick={startGame}
            disabled={bet <= 0 || bet > balance}
          >
            Deal
          </Button>
        )}

        {gameState === "playing" && (
          <div className="grid grid-cols-2 gap-2">
            <Button className="h-12 text-lg font-bold" onClick={hit}>Hit</Button>
            <Button className="h-12 text-lg font-bold" variant="secondary" onClick={stand}>Stand</Button>
          </div>
        )}
      </div>

      {/* Game Area */}
      <div className="flex-1 bg-background border border-border rounded-xl p-8 relative flex flex-col items-center min-h-[500px]">
        {/* Dealer Hand */}
        <div className="w-full mb-12">
          <h3 className="text-muted-foreground text-sm font-bold uppercase tracking-widest mb-4">
            Dealer {gameState === "ended" && `- ${calculateHandValue(dealerHand)}`}
          </h3>
          <div className="flex justify-center gap-2">
            {dealerHand.map((card, i) => (
              <PlayingCard key={i} card={card} hidden={gameState === "playing" && i === 1} />
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="my-auto h-12 flex items-center justify-center">
          {message && <div className="text-2xl font-black text-primary animate-in zoom-in">{message}</div>}
        </div>

        {/* Player Hand */}
        <div className="w-full mt-auto">
          <h3 className="text-muted-foreground text-sm font-bold uppercase tracking-widest mb-4">
            You - {calculateHandValue(playerHand)}
          </h3>
          <div className="flex justify-center gap-2">
            {playerHand.map((card, i) => (
              <PlayingCard key={i} card={card} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
