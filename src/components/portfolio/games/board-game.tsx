"use client";

import { Star } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { C1, C2, C3, shade } from "@/components/portfolio/art/colors";
import { unlock } from "@/components/portfolio/games/use-game-loop";
import { cn } from "@/lib/utils";

export type Tile = { kind: "start" | "project" | "skill" | "star"; title: string; text?: string; href?: string; face?: ReactNode };

const COUNT = 20;
const tones = [C1, C2, C3].map((color) => shade(color, 26));

/** Clockwise position on the edge of a board, from the top left corner. */
function edge(index: number, cols: number, rows: number) {
  if (index < cols) return [index + 1, 1];
  if (index < cols + rows - 1) return [cols, index - cols + 2];
  if (index < 2 * cols + rows - 2) return [2 * cols + rows - 2 - index, rows];
  return [1, 2 * (cols + rows) - 3 - index];
}

const pips = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

/** Roll the dice and walk the board. 7x5 squares on wide screens, 5x7 on phones: both have 20 on the edge. */
export function BoardGame({ tiles, pawn, children }: { tiles: Tile[]; pawn: ReactNode; children: ReactNode }) {
  const [at, setAt] = useState(0);
  const [dice, setDice] = useState(5);
  const [moving, setMoving] = useState(false);
  const [rolls, setRolls] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function roll() {
    const value = 1 + Math.floor(Math.random() * 6);
    timers.current = [];
    const later = (run: () => void, ms: number) => timers.current.push(setTimeout(run, ms));
    setMoving(true);
    setRolls(rolls + 1);
    for (let i = 0; i < 5; i += 1) later(() => setDice(1 + ((value + i * 2) % 6)), i * 80);
    later(() => setDice(value), 420);
    for (let i = 1; i <= value; i += 1) later(() => setAt((at + i) % COUNT), 500 + i * 230);
    later(() => {
      setMoving(false);
      if (at + value >= COUNT) unlock("Walked all the way around");
    }, 560 + value * 230);
  }

  const tile = tiles[at % tiles.length];
  return (
    <div className="grid grid-cols-5 gap-1.5 rounded-[1.5rem] border-b-[14px] border-black/40 bg-[#fff6e0] p-2.5 text-[#241a33] shadow-2xl md:grid-cols-7 md:gap-2.5 md:rounded-[2.5rem] md:p-5">
      {Array.from({ length: COUNT }, (_, index) => {
        const item = tiles[index % tiles.length];
        const [col, row] = edge(index, 5, 7);
        const [wideCol, wideRow] = edge(index, 7, 5);
        return (
          <div
            key={index}
            className={cn(
              "relative aspect-square [grid-area:var(--spot)] md:[grid-area:var(--wide)] md:aspect-[5/4]",
              index === at && "z-10"
            )}
            style={{ "--spot": `${row}/${col}`, "--wide": `${wideRow}/${wideCol}` } as CSSProperties}
          >
            <div
              className={cn(
                "grid h-full w-full place-items-center overflow-hidden rounded-lg border-b-4 border-black/25 p-1 text-white md:rounded-2xl md:border-b-[6px] [&>*]:max-h-full",
                item.kind === "star" ? "bg-[#ffc93d] text-[#241a33]" : item.kind === "start" && "bg-[#241a33]",
                item.kind === "project" && "p-0"
              )}
              style={item.kind === "skill" ? { background: tones[index % 3] } : undefined}
            >
              {item.kind === "star" ? <Star className="h-6 w-6 fill-current md:h-10 md:w-10" /> : item.kind === "start" ? <span className="font-heading text-xs md:text-xl">Start</span> : item.face}
            </div>
            {index === at ? (
              <span key={at} className="absolute -top-[45%] left-1/2 w-[62%] -translate-x-1/2 drop-shadow-[0_8px_4px_rgba(0,0,0,.4)]">
                <span className="block animate-in slide-in-from-top-4 duration-200">{pawn}</span>
              </span>
            ) : null}
          </div>
        );
      })}
      <div className="col-start-2 col-end-5 row-start-2 row-end-7 flex min-w-0 flex-col items-center justify-center gap-3 p-1 text-center md:col-end-7 md:row-end-5 md:gap-4 md:p-4">
        {children}
        <div className="flex flex-col items-center gap-3 md:flex-row md:gap-5">
          <svg aria-hidden viewBox="0 0 100 100" className={cn("h-14 w-14 transition-transform duration-500 md:h-20 md:w-20", moving && "scale-110")} style={{ transform: `rotate(${rolls * 360 - 8}deg)` }}>
            <rect x="4" y="8" width="92" height="90" rx="20" fill="#c9bfd8" />
            <rect x="4" y="2" width="92" height="90" rx="20" fill="white" stroke="#241a33" strokeWidth="4" />
            {pips[dice - 1].map((pip) => (
              <circle key={pip} cx={26 + (pip % 3) * 24} cy={23 + Math.floor(pip / 3) * 24} r="8.5" fill="#241a33" />
            ))}
          </svg>
          <button
            type="button"
            onClick={roll}
            disabled={moving}
            className="rounded-2xl border-b-[6px] border-black/30 bg-[#241a33] px-5 py-2.5 font-heading text-lg text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60 md:px-8 md:py-3.5 md:text-2xl"
          >
            Roll the dice
          </button>
        </div>
        <div role="status" className="min-h-[5rem] w-full text-sm md:min-h-[4rem] md:text-base">
          {moving ? null : rolls === 0 ? (
            "Land on a square to see what is there"
          ) : (
            <>
              <strong className="block truncate">{tile.title}</strong>
              {tile.text ? <span className="line-clamp-2">{tile.text}</span> : null}
              {tile.href ? (
                <a href={tile.href} className="font-semibold underline underline-offset-4">
                  See the project
                </a>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
