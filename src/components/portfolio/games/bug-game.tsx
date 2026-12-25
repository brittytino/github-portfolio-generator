"use client";

import { Play } from "lucide-react";
import { useEffect, useState } from "react";

import { Bug, Butterfly } from "@/components/portfolio/art/props";
import { unlock } from "@/components/portfolio/games/use-game-loop";
import { cn } from "@/lib/utils";

const TICKS = 200;
type Visitor = { cell: number; good: boolean; until: number; hit?: boolean };
type Game = { tick: number; score: number; visitors: Visitor[] };

function advance(game: Game): Game {
  const tick = game.tick + 1;
  const visitors = game.visitors.filter((visitor) => visitor.until > tick);
  const every = Math.max(3, 8 - Math.floor(tick / 40));
  if (tick % every === 0) {
    const free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((cell) => !visitors.some((visitor) => visitor.cell === cell));
    if (free.length > 0) {
      visitors.push({ cell: free[Math.floor(Math.random() * free.length)], good: Math.random() < 0.2, until: tick + Math.max(8, 16 - Math.floor(tick / 25)) });
    }
  }
  return { ...game, tick, visitors };
}

/** Twenty seconds of squashing bugs. Butterflies are features: leave them alone. */
export function BugGame() {
  const [game, setGame] = useState<Game | null>(null);
  const running = game !== null && game.tick < TICKS;
  const score = game?.score ?? 0;
  const over = game !== null && !running;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setGame((now) => now && advance(now)), 100);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (over && score >= 15) unlock(`Squashed ${score} bugs`);
  }, [over, score]);

  // A still picture before the first game
  const visitors: Visitor[] = running ? game.visitors : [{ cell: 1, good: false, until: 0 }, { cell: 5, good: true, until: 0 }, { cell: 6, good: false, until: 0 }];

  return (
    <div className="border-4 border-foreground bg-surface shadow-[12px_12px_0_hsl(var(--primary))]">
      <div className="flex items-center justify-between border-b-4 border-foreground px-4 py-3 font-heading text-lg">
        <span>Bugs squashed: {score}</span>
        <span className="tabular-nums">{Math.ceil((TICKS - (game?.tick ?? 0)) / 10)}s</span>
      </div>
      <div className="grid grid-cols-3 gap-2 p-3 sm:gap-3 sm:p-5">
        {Array.from({ length: 9 }, (_, cell) => {
          const visitor = visitors.find((item) => item.cell === cell);
          return (
            <button
              key={cell}
              type="button"
              disabled={!running}
              aria-label={visitor ? (visitor.good ? `Feature in window ${cell + 1}` : `Bug in window ${cell + 1}`) : `Empty window ${cell + 1}`}
              onPointerDown={() => {
                if (!running || !visitor || visitor.hit) return;
                setGame({
                  ...game,
                  score: Math.max(0, score + (visitor.good ? -3 : 1)),
                  visitors: game.visitors.map((item) => (item === visitor ? { ...item, hit: true, until: game.tick + 3 } : item))
                });
              }}
              className="relative aspect-square touch-manipulation overflow-hidden rounded-md bg-[#14122a] text-left"
            >
              <span aria-hidden className="absolute inset-x-0 top-0 flex h-[14%] items-center gap-1 bg-[#37335c] px-2">
                <i className="h-1.5 w-1.5 rounded-full bg-[#ff6b6b]" />
                <i className="h-1.5 w-1.5 rounded-full bg-[#ffd84d]" />
                <i className="h-1.5 w-1.5 rounded-full bg-[#5ddb8a]" />
              </span>
              <span aria-hidden className="absolute inset-x-3 top-[24%] space-y-1.5 sm:space-y-2.5">
                {[70, 45, 82, 58].map((width, line) => (
                  <i key={width} className={cn("block h-1 rounded-full opacity-50 sm:h-1.5", ["bg-primary", "bg-white/60", "bg-[hsl(var(--accent-3))]"][(line + cell) % 3])} style={{ width: `${(width + cell * 13) % 70 + 25}%` }} />
                ))}
              </span>
              {visitor ? (
                <span className={cn("absolute inset-x-[12%] bottom-[2%] top-[18%] animate-in zoom-in-50 duration-150", visitor.hit && "scale-y-[0.25] opacity-70")}>
                  {visitor.good ? <Butterfly className="h-full w-full" /> : <Bug className="h-full w-full" />}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="flex min-h-[4.5rem] flex-wrap items-center justify-between gap-3 border-t-4 border-foreground px-4 py-3">
        <p role="status" className="text-sm font-medium">
          {over ? `Time! You squashed ${score} ${score === 1 ? "bug" : "bugs"}.` : "Squash bugs. Butterflies are features, so leave them."}
        </p>
        {running ? null : (
          <button
            type="button"
            onClick={() => setGame({ tick: 0, score: 0, visitors: [] })}
            className="flex items-center gap-2 bg-primary px-5 py-2.5 font-heading text-lg text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-4 w-4 fill-current" />
            {over ? "Play again" : "Start hunting"}
          </button>
        )}
      </div>
    </div>
  );
}
