"use client";

import { useEffect, useState, type ReactNode } from "react";

import { seeded } from "@/components/portfolio/art/colors";
import { unlock } from "@/components/portfolio/games/use-game-loop";
import { cn } from "@/lib/utils";

function shuffle<T>(items: T[], random: () => number) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const deal = (count: number, random: () => number) => shuffle([...Array(count).keys(), ...Array(count).keys()], random);

/** Memory game: find the pairs of skills. */
export function MatchGame({ faces }: { faces: Array<{ name: string; icon: ReactNode }> }) {
  // The first deal is fixed so the server and the browser draw the same board.
  const [cards, setCards] = useState(() => deal(faces.length, seeded("first deal")));
  const [open, setOpen] = useState<number[]>([]);
  const [solved, setSolved] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const won = solved.length === faces.length;

  useEffect(() => {
    if (open.length < 2) return;
    const timer = setTimeout(() => setOpen([]), 850);
    return () => clearTimeout(timer);
  }, [open]);

  function flip(index: number) {
    if (open.length === 2 || open.includes(index) || solved.includes(cards[index])) return;
    const next = [...open, index];
    setOpen(next);
    if (next.length < 2) return;
    setMoves(moves + 1);
    if (cards[next[0]] === cards[next[1]]) {
      setSolved([...solved, cards[index]]);
      setOpen([]);
      if (solved.length + 1 === faces.length) unlock(`Matched every pair in ${moves + 1} moves`);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
        {cards.map((face, index) => {
          const shown = open.includes(index) || solved.includes(face);
          return (
            <button
              key={index}
              type="button"
              onClick={() => flip(index)}
              aria-label={shown ? faces[face].name : `Hidden card ${index + 1}`}
              className="group aspect-square [perspective:700px]"
            >
              <span className={cn("relative block h-full w-full transition-transform duration-300 [transform-style:preserve-3d]", shown && "[transform:rotateY(180deg)]")}>
                <span className="absolute inset-0 grid place-items-center rounded-2xl border-b-[6px] border-black/25 bg-primary font-heading text-3xl font-bold text-primary-foreground transition-transform [backface-visibility:hidden] group-hover:-translate-y-1 sm:text-5xl">
                  ?
                </span>
                <span
                  className={cn(
                    "absolute inset-0 flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border-4 bg-white p-1 text-[11px] font-semibold text-neutral-900 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:text-sm",
                    solved.includes(face) ? "border-green-500" : "border-neutral-300"
                  )}
                >
                  {faces[face].icon}
                  <span className="max-w-full truncate">{faces[face].name}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex min-h-12 items-center justify-between gap-4 font-medium">
        <p role="status">
          {won ? `All pairs found in ${moves} moves!` : `Pairs ${solved.length}/${faces.length}, moves ${moves}`}
        </p>
        {moves > 0 ? (
          <button
            type="button"
            onClick={() => {
              setCards(deal(faces.length, Math.random));
              setOpen([]);
              setSolved([]);
              setMoves(0);
            }}
            className="rounded-full bg-foreground px-5 py-2.5 text-background transition-transform hover:scale-105"
          >
            New game
          </button>
        ) : null}
      </div>
    </div>
  );
}
