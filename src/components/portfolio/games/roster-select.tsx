"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type Entry = { id: string; title: string; art: ReactNode; detail: ReactNode };

/** Character-select screen: pick a tile, the big panel follows. */
export function RosterSelect({ entries }: { entries: Entry[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
      <div className="min-w-0">
        {entries.map((entry, index) => (
          <article key={entry.id} id={`project-${entry.id}`} hidden={index !== active} className="animate-in fade-in slide-in-from-left-8 duration-300">
            <div className="roster-frame overflow-hidden bg-primary p-1.5">
              <div className="roster-frame overflow-hidden">{entry.art}</div>
            </div>
            {entry.detail}
          </article>
        ))}
      </div>
      <div>
        <p className="mb-4 font-heading text-2xl" aria-hidden>
          Choose a project
        </p>
        <div className="grid grid-cols-3 gap-3">
          {entries.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={index === active}
              aria-label={entry.title}
              onClick={() => setActive(index)}
              onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
              className={cn(
                "relative aspect-square -skew-x-6 overflow-hidden border-4 transition-transform",
                index === active ? "z-10 scale-110 border-primary shadow-[0_0_30px_hsl(var(--primary)/0.7)]" : "border-foreground/40"
              )}
            >
              <span aria-hidden className="absolute inset-[-14%] skew-x-6 [&>*]:h-full [&>*]:w-full [&>*]:aspect-auto">
                {entry.art}
              </span>
              <span className="absolute inset-x-0 bottom-0 truncate bg-black/80 px-1.5 py-1 text-xs font-semibold text-white">{entry.title}</span>
              {index === active ? <span className="absolute left-0 top-0 bg-primary px-2 font-heading text-primary-foreground">P1</span> : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
