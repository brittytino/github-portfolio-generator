"use client";

import { Trophy } from "lucide-react";
import { useEffect, useState } from "react";

/** Tracks which sections the visitor has reached and announces achievements. */
export function ExplorerHud({ sections }: { sections: string[] }) {
  const [seen, setSeen] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const key = sections.join();

  useEffect(() => {
    const ids = key.split(",");
    const reached = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        const before = reached.size;
        entries.forEach((entry) => entry.isIntersecting && reached.add(entry.target.id));
        if (reached.size === before) return;
        setSeen([...reached]);
        if (reached.size === ids.length) setToast("Explored the whole portfolio");
      },
      { rootMargin: "-30% 0px -30% 0px" }
    );
    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    const onAchievement = (event: Event) => setToast((event as CustomEvent<string>).detail);
    window.addEventListener("playfolio:achievement", onAchievement);
    return () => {
      observer.disconnect();
      window.removeEventListener("playfolio:achievement", onAchievement);
    };
  }, [key]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div data-hud className="pointer-events-none fixed bottom-4 left-4 z-40 print:hidden">
      <div role="status">
        {toast ? (
          <p className="mb-3 flex items-center gap-3 rounded-xl bg-primary px-4 py-3 text-primary-foreground shadow-xl animate-in fade-in slide-in-from-bottom-4">
            <Trophy className="h-6 w-6 shrink-0" />
            <span>
              <span className="block text-xs">Achievement unlocked</span>
              <span className="block font-heading">{toast}</span>
            </span>
          </p>
        ) : null}
      </div>
      <div className="flex w-fit items-center gap-3 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium shadow-lg">
        <span className="h-2 w-20 overflow-hidden rounded-full bg-foreground/15 md:w-32">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${(seen.length / sections.length) * 100}%` }}
          />
        </span>
        <span className="tabular-nums">
          {seen.length}/{sections.length} explored
        </span>
      </div>
    </div>
  );
}
