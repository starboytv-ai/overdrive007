import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/auth-context";
import { useBalance } from "@/hooks/use-balance";
import { Button } from "@/components/ui/button";
import { Gift, Clock } from "lucide-react";

const SEGMENTS = [
  { label: "$500",    amount: 500,   color: "#1a472a", textColor: "#4ade80" },
  { label: "$1,000",  amount: 1000,  color: "#14532d", textColor: "#86efac" },
  { label: "$2,500",  amount: 2500,  color: "#166534", textColor: "#bbf7d0" },
  { label: "$750",    amount: 750,   color: "#15803d", textColor: "#4ade80" },
  { label: "$10,000", amount: 10000, color: "#00FF41", textColor: "#000000" },
  { label: "$3,000",  amount: 3000,  color: "#16a34a", textColor: "#d1fae5" },
  { label: "$1,500",  amount: 1500,  color: "#15803d", textColor: "#a7f3d0" },
  { label: "$5,000",  amount: 5000,  color: "#00cc33", textColor: "#000000" },
];

const N = SEGMENTS.length;
const SLICE_DEG = 360 / N;

function spinKey(username: string) {
  return `fakecasino_last_spin_${username}`;
}

function getLastSpin(username: string): number | null {
  const raw = localStorage.getItem(spinKey(username));
  return raw ? Number(raw) : null;
}

function hasSpunToday(username: string): boolean {
  const last = getLastSpin(username);
  if (!last) return false;
  const now = new Date();
  const lastDate = new Date(last);
  return (
    now.getFullYear() === lastDate.getFullYear() &&
    now.getMonth() === lastDate.getMonth() &&
    now.getDate() === lastDate.getDate()
  );
}

function timeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight.getTime() - now.getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function WheelSVG({ rotation }: { rotation: number }) {
  const cx = 200;
  const cy = 200;
  const r = 190;

  return (
    <svg
      width="400"
      height="400"
      viewBox="0 0 400 400"
      style={{ transform: `rotate(${rotation}deg)`, transition: "transform 0s" }}
    >
      {SEGMENTS.map((seg, i) => {
        const startAngle = (i * SLICE_DEG - 90) * (Math.PI / 180);
        const endAngle = ((i + 1) * SLICE_DEG - 90) * (Math.PI / 180);
        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);
        const midAngle = ((i + 0.5) * SLICE_DEG - 90) * (Math.PI / 180);
        const textR = r * 0.65;
        const tx = cx + textR * Math.cos(midAngle);
        const ty = cy + textR * Math.sin(midAngle);
        const textRotation = (i + 0.5) * SLICE_DEG;

        return (
          <g key={i}>
            <path
              d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
              fill={seg.color}
              stroke="#000"
              strokeWidth="2"
            />
            <text
              x={tx}
              y={ty}
              fill={seg.textColor}
              fontSize="13"
              fontWeight="bold"
              fontFamily="monospace"
              textAnchor="middle"
              dominantBaseline="middle"
              transform={`rotate(${textRotation}, ${tx}, ${ty})`}
            >
              {seg.label}
            </text>
          </g>
        );
      })}
      {/* Center circle */}
      <circle cx={cx} cy={cy} r={24} fill="#000" stroke="#00FF41" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={10} fill="#00FF41" />
      {/* Outer ring */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#00FF41" strokeWidth="3" />
    </svg>
  );
}

export default function DailySpin() {
  const { session } = useAuth();
  const { addBalance } = useBalance();
  const username = session!.username;

  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [alreadySpun, setAlreadySpun] = useState(() => hasSpunToday(username));
  const [prize, setPrize] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(timeUntilMidnight());
  const rotationRef = useRef(0);
  const animFrameRef = useRef<number>();

  useEffect(() => {
    if (!alreadySpun) return;
    const id = setInterval(() => setCountdown(timeUntilMidnight()), 1000);
    return () => clearInterval(id);
  }, [alreadySpun]);

  function pickSegmentIndex(): number {
    // Weighted: higher prizes less likely
    const weights = [30, 25, 15, 28, 2, 10, 20, 5]; // matches SEGMENTS order
    const total = weights.reduce((a, b) => a + b, 0);
    let rand = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      rand -= weights[i];
      if (rand <= 0) return i;
    }
    return 0;
  }

  function spin() {
    if (spinning || alreadySpun) return;

    const winIndex = pickSegmentIndex();
    // The winning segment should end up at the top (pointer is at top = 270deg from right = 90deg from top)
    // Segment i occupies [i*SLICE_DEG, (i+1)*SLICE_DEG] from the top (since we offset -90 in SVG)
    // To land segment i at the pointer (top), we need its center at 0 degrees from the start
    // Center of segment i = (i + 0.5) * SLICE_DEG degrees from the top of the wheel
    // We need to rotate the wheel so the center of winIndex ends at 0deg (top)
    // Final rotation = 360*N (many full spins) - center_of_winning_segment
    const centerOfWinner = (winIndex + 0.5) * SLICE_DEG;
    const extraSpins = 360 * 8;
    const targetRotation = rotationRef.current + extraSpins + (360 - (rotationRef.current % 360)) - centerOfWinner;

    setSpinning(true);
    setPrize(null);

    const startTime = performance.now();
    const duration = 4500;
    const startRot = rotationRef.current;
    const totalDelta = targetRotation - startRot;

    function animate(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startRot + totalDelta * eased;
      rotationRef.current = current;
      setRotation(current);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        rotationRef.current = targetRotation;
        setRotation(targetRotation);
        setSpinning(false);
        setAlreadySpun(true);
        setPrize(SEGMENTS[winIndex].amount);
        addBalance(SEGMENTS[winIndex].amount);
        localStorage.setItem(spinKey(username), Date.now().toString());
      }
    }

    animFrameRef.current = requestAnimationFrame(animate);
  }

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 w-full flex flex-col items-center gap-8">
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Gift className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-black tracking-tight text-foreground">
            DAILY <span className="text-primary">SPIN</span>
          </h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Spin once per day for a free bonus — up to $10,000
        </p>
      </div>

      {/* Wheel + pointer */}
      <div className="relative flex items-center justify-center">
        {/* Pointer arrow at top */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10"
          style={{ width: 0, height: 0, borderLeft: "12px solid transparent", borderRight: "12px solid transparent", borderTop: "28px solid #00FF41", filter: "drop-shadow(0 0 6px #00FF41)" }}
        />
        {/* Glow ring */}
        <div className="absolute inset-0 rounded-full bg-primary/5 blur-xl" />
        <div
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "none" : "transform 0s",
            willChange: "transform",
            borderRadius: "50%",
            boxShadow: "0 0 30px rgba(0,255,65,0.15), 0 0 60px rgba(0,255,65,0.05)",
          }}
        >
          <WheelSVG rotation={0} />
        </div>
      </div>

      {/* Prize result */}
      {prize !== null && (
        <div
          data-testid="text-prize-result"
          className="text-center animate-in zoom-in duration-300"
        >
          <div className="text-4xl font-black text-primary">
            +${prize.toLocaleString()}
          </div>
          <div className="text-muted-foreground text-sm mt-1">added to your balance</div>
        </div>
      )}

      {/* CTA / countdown */}
      {alreadySpun ? (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Clock className="w-4 h-4" />
            <span>Next spin available in</span>
          </div>
          <div
            data-testid="text-countdown"
            className="font-mono font-black text-3xl text-primary tracking-widest"
          >
            {countdown}
          </div>
        </div>
      ) : (
        <Button
          data-testid="button-spin"
          onClick={spin}
          disabled={spinning}
          className="h-14 px-12 text-lg font-black uppercase tracking-widest bg-primary hover:bg-primary/90 text-black rounded-xl shadow-[0_0_20px_rgba(0,255,65,0.3)] transition-all"
        >
          {spinning ? "Spinning…" : "Spin for Free"}
        </Button>
      )}
    </div>
  );
}
