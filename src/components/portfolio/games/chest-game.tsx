"use client";

import { useEffect, useRef, useState } from "react";

import { Chest } from "@/components/portfolio/art/props";
import { unlock } from "@/components/portfolio/games/use-game-loop";

type Phase = "ready" | "show" | "mix" | "pick" | "won" | "lost";

/** Watch the chest with the treasure, then find it after the shuffle. It gets faster every round. */
export function ChestGame({ prizes }: { prizes: string[] }) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [spots, setSpots] = useState([0, 1, 2]);
  const [prize, setPrize] = useState(1);
  const [picked, setPicked] = useState(-1);
  const [round, setRound] = useState(1);
  const [speed, setSpeed] = useState(400);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function start() {
    const level = phase === "won" ? round + 1 : 1;
    const pace = Math.max(170, 430 - level * 45);
    const swaps = 4 + level;
    const later = (run: () => void, ms: number) => timers.current.push(setTimeout(run, ms));
    timers.current = [];
    setRound(level);
    setSpeed(pace);
    setPrize(Math.floor(Math.random() * 3));
    setPicked(-1);
    setPhase("show");
    later(() => setPhase("mix"), 1100);
    for (let i = 0; i < swaps; i += 1) {
      later(() => {
        const still = Math.floor(Math.random() * 3);
        const [a, b] = [0, 1, 2].filter((chest) => chest !== still);
        setSpots((now) => now.map((spot, chest) => (chest === a ? now[b] : chest === b ? now[a] : spot)));
      }, 1500 + i * (pace + 60));
    }
    later(() => setPhase("pick"), 1500 + swaps * (pace + 60) + 80);
  }

  function pick(chest: number) {
    setPicked(chest);
    const won = chest === prize;
    setPhase(won ? "won" : "lost");
    if (won && round === 3) unlock("Found the treasure three times");
  }

  const text = {
    ready: "Keep your eye on the treasure",
    show: "Remember this one",
    mix: "Watch closely",
    pick: "Where is it?",
    won: `You found ${prizes[(round - 1) % prizes.length]}! Round ${round} cleared.`,
    lost: `Empty! You reached round ${round}.`
  }[phase];

  return (
    <div className="text-center text-white">
      <div className="relative mx-auto h-44 max-w-3xl sm:h-64">
        {spots.map((spot, chest) => {
          const open = (phase === "show" && chest === prize) || ((phase === "won" || phase === "lost") && (chest === picked || chest === prize));
          return (
            <button
              key={chest}
              type="button"
              disabled={phase !== "pick"}
              onClick={() => pick(chest)}
              aria-label={`${["Left", "Middle", "Right"][spot]} chest`}
              className="absolute bottom-0 w-[31%] transition-[left] ease-in-out enabled:cursor-pointer enabled:hover:brightness-125"
              style={{ left: `${spot * 34.5}%`, transitionDuration: `${speed}ms` }}
            >
              {/* The wrong chest opens too, but with nothing inside */}
              <Chest open={open && chest === prize} className={open && chest !== prize ? "opacity-40" : undefined} />
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-4 text-lg font-semibold">
        {text}
      </p>
      <button
        type="button"
        onClick={start}
        disabled={phase === "show" || phase === "mix" || phase === "pick"}
        className="mt-4 rounded-lg border-b-4 border-black/40 bg-primary px-8 py-3 font-heading text-xl text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-0"
      >
        {phase === "ready" ? "Shuffle the chests" : phase === "won" ? "Next round" : "Try again"}
      </button>
    </div>
  );
}
