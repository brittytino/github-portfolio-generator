import { createElement } from "react";

import { Artwork } from "@/components/portfolio/art/artwork";
import { BG, C1, mix } from "@/components/portfolio/art/colors";
import { getTechIcon } from "@/components/portfolio/tech-pill";
import { cn } from "@/lib/utils";

/** Generated cover, shown whenever a project has no screenshot of its own. */
export function ProjectArt({ title, tech = [], className }: { title: string; tech?: string[]; className?: string }) {
  const icon = tech.map(getTechIcon).find(Boolean);

  return (
    <div aria-hidden className={cn("relative aspect-video w-full overflow-hidden", className)} style={{ background: mix(C1, 20, BG) }}>
      <Artwork title={title} />
      {icon ? (
        <span
          className="absolute bottom-[7%] left-[4%] grid aspect-square w-[13%] min-w-9 max-w-16 place-items-center rounded-[22%] shadow-lg"
          style={{ background: BG, color: "hsl(var(--foreground))" }}
        >
          {createElement(icon, { className: "h-1/2 w-1/2" })}
        </span>
      ) : null}
    </div>
  );
}
