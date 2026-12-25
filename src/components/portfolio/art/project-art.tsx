import { createElement, type ReactNode } from "react";

import { getTechIcon } from "@/components/portfolio/tech-pill";
import { cn } from "@/lib/utils";

export const C1 = "hsl(var(--primary))";
export const C2 = "hsl(var(--accent-2))";
export const C3 = "hsl(var(--accent-3))";
export const BG = "hsl(var(--background))";

export const mix = (a: string, percent: number, b: string) => `color-mix(in oklab, ${a} ${percent}%, ${b})`;
export const shade = (color: string, percent: number) => mix(color, 100 - percent, "black");
export const lighten = (color: string, percent: number) => mix(color, 100 - percent, "white");

/** Small seeded generator, so a title always gets the same artwork. */
export function seeded(text: string) {
  let state = 2166136261;
  for (const char of text) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;
const colors = [C1, C2, C3];
const pick = (random: Random, list: readonly string[] = colors) => list[Math.floor(random() * list.length)];

/** Isometric block, drawn from the center of its base. */
export function IsoBlock({ x, y, w, h, color }: { x: number; y: number; w: number; h: number; color: string }) {
  const d = w / 2;
  return (
    <>
      <path d={`M${x - w} ${y}v${-h}l${w} ${d}v${h}z`} fill={shade(color, 22)} />
      <path d={`M${x + w} ${y}v${-h}l${-w} ${d}v${h}z`} fill={shade(color, 44)} />
      <path d={`M${x - w} ${y - h}l${w} ${-d}l${w} ${d}l${-w} ${d}z`} fill={lighten(color, 14)} />
    </>
  );
}

const motifs: Array<(random: Random) => ReactNode> = [
  // Tiles
  (random) =>
    Array.from({ length: 40 }, (_, index) => {
      const x = (index % 8) * 80;
      const y = Math.floor(index / 8) * 80 - 20;
      const color = pick(random);
      const turn = Math.floor(random() * 4) * 90;
      const kind = Math.floor(random() * 5);
      return (
        <g key={index} transform={`translate(${x} ${y}) rotate(${turn} 40 40)`}>
          <rect width="80.5" height="80.5" fill={random() > 0.55 ? mix(pick(random), 45, BG) : "transparent"} />
          {kind === 0 ? <path d="M0 0h80a80 80 0 0 1-80 80z" fill={color} /> : null}
          {kind === 1 ? <path d="M0 0h80L0 80z" fill={color} /> : null}
          {kind === 2 ? <circle cx="40" cy="40" r="27" fill={color} /> : null}
          {kind === 3 ? <path d="M0 40a40 40 0 0 1 80 0z" fill={color} /> : null}
        </g>
      );
    }),
  // Blocks
  (random) =>
    Array.from({ length: 63 }, (_, index) => {
      const row = Math.floor(index / 9);
      return (
        <IsoBlock
          key={index}
          x={(index % 9) * 84 + (row % 2) * 42 - 10}
          y={row * 44 + 90}
          w={38}
          h={12 + random() ** 2 * 120}
          color={pick(random)}
        />
      );
    }),
  // Dunes
  (random) => (
    <>
      <circle cx={150 + random() * 340} cy={120} r={62} fill={lighten(C1, 25)} />
      {[0, 1, 2, 3, 4].map((layer) => {
        const y = 150 + layer * 45;
        const a = 40 + random() * 70;
        const b = 40 + random() * 70;
        const color = [C3, C2, C1, C3, C2][layer];
        return (
          <path
            key={layer}
            d={`M0 ${y}C110 ${y - a} 190 ${y + b} 320 ${y}S530 ${y - b} 640 ${y + 20}V360H0z`}
            fill={shade(color, 8 + layer * 13)}
          />
        );
      })}
    </>
  ),
  // Orbits
  (random) => {
    const cx = 200 + random() * 240;
    return (
      <>
        {Array.from({ length: 50 }, (_, index) => (
          <circle key={index} cx={random() * 640} cy={random() * 360} r={random() * 2 + 0.5} fill="hsl(var(--foreground))" opacity={0.6} />
        ))}
        <circle cx={cx} cy="180" r="58" fill={C1} />
        <path d={`M${cx - 58} 180a58 58 0 0 0 116 0c-40 26-76 26-116 0z`} fill={shade(C1, 24)} />
        {[110, 165, 225, 290].map((radius, index) => {
          const angle = random() * Math.PI * 2;
          return (
            <g key={radius}>
              <ellipse cx={cx} cy="180" rx={radius} ry={radius * 0.42} fill="none" stroke={mix(colors[index % 3], 60, BG)} strokeWidth="2" />
              <circle
                cx={cx + Math.cos(angle) * radius}
                cy={180 + Math.sin(angle) * radius * 0.42}
                r={9 + random() * 15}
                fill={colors[(index + 1) % 3]}
              />
            </g>
          );
        })}
      </>
    );
  },
  // Circuit
  (random) =>
    Array.from({ length: 17 }, (_, index) => {
      const y = index * 23 + 4;
      const start = random() * 160;
      const bend = 180 + random() * 230;
      const drop = (random() > 0.5 ? 1 : -1) * 23 * (1 + Math.floor(random() * 2));
      const end = bend + Math.abs(drop) + 40 + random() * 160;
      const color = pick(random);
      return (
        <g key={index} stroke={color} strokeWidth="7" fill={BG} strokeLinejoin="round">
          <path d={`M${start} ${y}H${bend}l${Math.abs(drop)} ${drop}H${end}`} fill="none" />
          <circle cx={start} cy={y} r="8" />
          <circle cx={end} cy={y + drop} r="8" fill={color} />
        </g>
      );
    }),
  // Peaks
  (random) => (
    <>
      <circle cx={420 + random() * 100} cy="105" r="52" fill={C2} />
      {[0, 1, 2].map((layer) =>
        Array.from({ length: 4 }, (_, index) => {
          const x = index * 200 + random() * 90 - 90 + layer * 30;
          const top = 70 + layer * 70 + random() * 50;
          const half = 130 + random() * 60;
          const color = [C3, C1, C2][layer];
          return (
            <g key={`${layer}-${index}`}>
              <path d={`M${x} ${top}L${x + half} 360H${x - half}z`} fill={shade(color, 15 + layer * 14)} />
              <path d={`M${x} ${top}L${x + half} 360H${x + 20}z`} fill={shade(color, 34 + layer * 14)} />
            </g>
          );
        })
      )}
    </>
  )
];

/** Generated cover, shown whenever a project has no screenshot of its own. */
export function ProjectArt({ title, tech = [], className }: { title: string; tech?: string[]; className?: string }) {
  const random = seeded(title);
  const motif = motifs[Math.floor(random() * motifs.length)];
  const icon = tech.map(getTechIcon).find(Boolean);

  return (
    <div aria-hidden className={cn("relative aspect-video w-full overflow-hidden", className)} style={{ background: mix(C1, 20, BG) }}>
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        {motif(random)}
      </svg>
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
