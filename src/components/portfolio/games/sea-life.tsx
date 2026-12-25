"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Submarine } from "@/components/portfolio/art/sea";
import { unlock } from "@/components/portfolio/games/use-game-loop";
import { cn } from "@/lib/utils";

/** Submarine and depth gauge that follow the scroll position. */
export function DiveGauge() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setProgress(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-y-0 right-3 z-30 hidden w-24 print:hidden xl:block">
      <div className="absolute right-0 w-24 text-center transition-[top] duration-300" style={{ top: `${14 + progress * 66}%` }}>
        <Submarine className="w-full" />
        <span className="rounded-full bg-[#041a33] px-3 py-1 text-xs font-semibold tabular-nums text-white">
          {Math.round(progress * 1000)} m
        </span>
      </div>
    </div>
  );
}

/** Creatures hidden down the page. Finding them all is an achievement. */
export function CreatureHunt({ creatures }: { creatures: Array<{ name: string; top: string; side: string; size: number; art: ReactNode }> }) {
  const [found, setFound] = useState<string[]>([]);
  return creatures.map((creature) => {
    const done = found.includes(creature.name);
    return (
      <button
        key={creature.name}
        type="button"
        aria-label={done ? `${creature.name}, found` : `Mystery creature`}
        onClick={() => {
          if (done) return;
          const next = [...found, creature.name];
          setFound(next);
          unlock(next.length === creatures.length ? "Found every sea creature" : `Spotted: ${creature.name} (${next.length}/${creatures.length})`);
        }}
        className={cn("float-slower absolute z-10 max-md:-mx-3 transition-[filter] duration-500 print:hidden", done ? "drop-shadow-[0_0_18px_#fff]" : "hover:brightness-125")}
        // Shrinks with the screen so it stays in the margin and card padding, never over text.
        style={{ top: creature.top, width: `clamp(${creature.size / 2.2}px, ${creature.size / 12.8}vw, ${creature.size}px)`, ...(creature.side.startsWith("-") ? { right: creature.side.slice(1) } : { left: creature.side }) }}
      >
        {creature.art}
      </button>
    );
  });
}
