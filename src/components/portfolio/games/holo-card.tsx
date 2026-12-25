"use client";

import { RotateCw } from "lucide-react";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";

import { unlock } from "@/components/portfolio/games/use-game-loop";

/** Card that leans toward the pointer, catches the light and flips over. */
export function HoloCard({ id, title, front, back }: { id: string; title: string; front: ReactNode; back: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);

  function lean(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !card.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.current.style.setProperty("--x", x.toFixed(3));
    card.current.style.setProperty("--y", y.toFixed(3));
  }
  function rest() {
    card.current?.style.removeProperty("--x");
    card.current?.style.removeProperty("--y");
  }

  return (
    <article id={id} onPointerMove={lean} onPointerLeave={rest} className="holo-scene group relative scroll-mt-10">
      <div ref={card} className="holo-card" data-flipped={flipped}>
        <div className="holo-face" inert={flipped}>
          {front}
          <span aria-hidden className="holo-foil" />
        </div>
        <div className="holo-face holo-back" inert={!flipped}>
          {back}
        </div>
      </div>
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={`Flip the ${title} card`}
        onClick={() => {
          if (!flipped) unlock(`Inspected ${title}`);
          setFlipped(!flipped);
        }}
        className="absolute bottom-5 right-5 z-10 grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:rotate-90"
      >
        <RotateCw className="h-5 w-5" />
      </button>
    </article>
  );
}
