"use client";

import { useRef, useState, type ReactNode } from "react";

import { unlock } from "@/components/portfolio/games/use-game-loop";

export type Clue = { id: string; x: number; y: number; turn: number; node: ReactNode; className?: string; wideOnly?: boolean };

/** Pinned photos joined by string to the first one. Drag them and the string follows. */
export function CaseBoard({ clues }: { clues: Clue[] }) {
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const [spots, setSpots] = useState(() => Object.fromEntries(clues.map(({ id, x, y }) => [id, { x, y }])));
  const [top, setTop] = useState("");
  const spot = (clue: Clue) => spots[clue.id] ?? clue;
  const hub = spot(clues[0]);

  const locate = (event: { clientX: number; clientY: number }) => {
    const box = board.current!.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 };
  };

  return (
    <div ref={board} aria-hidden className="absolute inset-0">
      {/* First, so the string runs behind the photos */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        {clues.slice(1).map((clue) => {
          const { x, y } = spot(clue);
          return (
            <path
              key={clue.id}
              className={clue.wideOnly ? "hidden md:block" : undefined}
              d={`M${hub.x} ${hub.y}Q${(hub.x + x) / 2} ${(hub.y + y) / 2 + 3} ${x} ${y}`}
              fill="none"
              stroke="#c81e2d"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>
      {clues.map((clue) => {
        const { x, y } = spot(clue);
        return (
          <div
            key={clue.id}
            className={`absolute ${clue.wideOnly ? "hidden md:block" : ""} cursor-grab select-none [touch-action:pan-y] active:cursor-grabbing ${clue.className ?? ""}`}
            style={{ left: `${x}%`, top: `${y}%`, transform: `translateX(-50%) rotate(${clue.turn}deg)`, transformOrigin: "50% 0", zIndex: top === clue.id ? 3 : 1 }}
            onPointerDown={(event) => {
              const at = locate(event);
              drag.current = { id: clue.id, dx: at.x - x, dy: at.y - y };
              setTop(clue.id);
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const held = drag.current;
              if (!held || held.id !== clue.id) return;
              const at = locate(event);
              const clamp = (value: number, max: number) => Math.min(max, Math.max(2, value));
              setSpots({ ...spots, [clue.id]: { x: clamp(at.x - held.dx, 98), y: clamp(at.y - held.dy, 80) } });
            }}
            onPointerUp={() => {
              if (drag.current) unlock("Rearranged the evidence");
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          >
            {clue.node}
            <span className="absolute left-1/2 top-[-9px] h-5 w-5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ff9d9d,#d3202f_55%,#7d0e19)] shadow-[3px_6px_5px_rgba(0,0,0,.4)]" />
          </div>
        );
      })}
    </div>
  );
}
