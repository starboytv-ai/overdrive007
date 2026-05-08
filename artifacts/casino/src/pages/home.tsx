import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Play, Sparkles, Zap, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-background">
      <section className="w-full py-20 lg:py-32 xl:py-40 flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
        
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 relative z-10 text-foreground">
          WELCOME TO <span className="text-primary drop-shadow-[0_0_15px_rgba(0,255,65,0.5)]">FAKECASINO</span>
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground max-w-[600px] mb-10 relative z-10 font-light">
          The ultimate free-to-play crypto-style casino experience. No real money, pure adrenaline.
        </p>
        
        <div className="flex gap-4 relative z-10">
          <Link href="/games">
            <Button size="lg" className="h-14 px-8 text-lg font-bold rounded-full shadow-[0_0_20px_rgba(0,255,65,0.3)] hover:shadow-[0_0_30px_rgba(0,255,65,0.5)] transition-all">
              <Play className="mr-2 h-5 w-5 fill-current" /> EXPLORE GAMES
            </Button>
          </Link>
        </div>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 py-20 grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-foreground">100% Free to Play</h3>
          <p className="text-muted-foreground leading-relaxed">
            Start with $100,000 in virtual balance. Reset it anytime. No credit card required, ever.
          </p>
        </div>
        
        <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <Zap className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-foreground">Instant Action</h3>
          <p className="text-muted-foreground leading-relaxed">
            Play Originals like Crash, Mines, and Plinko directly in your browser with zero latency.
          </p>
        </div>
        
        <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-foreground">No Sign-Up Needed</h3>
          <p className="text-muted-foreground leading-relaxed">
            Your progress is saved locally. Just open the site and start playing immediately.
          </p>
        </div>
      </section>
    </div>
  );
}
