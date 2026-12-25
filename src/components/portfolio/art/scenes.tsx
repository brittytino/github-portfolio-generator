"use client";

import { useId } from "react";

import { BG, C1, C2, C3, lighten, mix, seeded, shade } from "@/components/portfolio/art/colors";
import { IsoBlock } from "@/components/portfolio/art/iso-block";
import type { ProjectView } from "@/lib/portfolio-view";

const palette = [C1, C2, C3];

/* ---------------------------------- Space ---------------------------------- */

/** Repeats as a tile, so stars stay the same size however long the page is. */
export function Stars() {
  const id = useId();
  const random = seeded("night sky");
  return (
    <svg aria-hidden className="absolute inset-0 -z-10 h-full w-full">
      <pattern id={id} width="1000" height="1000" patternUnits="userSpaceOnUse">
        {Array.from({ length: 170 }, (_, index) => (
          <circle
            key={index}
            cx={(random() * 1000).toFixed(1)}
            cy={(random() * 1000).toFixed(1)}
            r={(0.4 + random() ** 3 * 1.8).toFixed(2)}
            fill={index % 9 === 0 ? C2 : "hsl(var(--foreground))"}
            opacity={(0.25 + random() * 0.7).toFixed(2)}
          />
        ))}
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** A planet whose surface, rings and moon come from the project title. */
export function Planet({ seed, index, className }: { seed: string; index: number; className?: string }) {
  const id = useId();
  const random = seeded(seed);
  const base = palette[index % 3];
  const other = palette[(index + 1) % 3];
  const kind = index % 4;

  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className} overflow="visible">
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="100" cy="100" r="62" />
        </clipPath>
        <radialGradient id={`${id}s`} cx="0.32" cy="0.28" r="0.85">
          <stop offset="0" stopColor="white" stopOpacity="0.5" />
          <stop offset="0.35" stopColor="white" stopOpacity="0" />
          <stop offset="0.6" stopColor="black" stopOpacity="0.1" />
          <stop offset="1" stopColor="black" stopOpacity="0.75" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="70" fill={base} opacity="0.16" />
      {kind === 1 ? (
        <path
          d="M100 100m-98 0a98 26 0 0 1 196 0"
          transform="rotate(-18 100 100)"
          fill="none"
          stroke={other}
          strokeWidth="11"
          opacity="0.75"
        />
      ) : null}
      <g clipPath={`url(#${id}c)`}>
        <rect width="200" height="200" fill={base} />
        {kind === 0 || kind === 1
          ? Array.from({ length: 6 }, (_, band) => {
              const y = 42 + band * 21 + random() * 6;
              const bend = 8 + random() * 10;
              return (
                <path
                  key={band}
                  d={`M30 ${y}q35 ${-bend} 70 0t70 0v${6 + random() * 9}q-35 ${bend} -70 0t-70 0z`}
                  fill={band % 2 ? shade(base, 28) : mix(other, 70, base)}
                />
              );
            })
          : null}
        {kind === 2
          ? Array.from({ length: 11 }, (_, crater) => {
              const x = 45 + random() * 110;
              const y = 45 + random() * 110;
              const r = 4 + random() * 13;
              return (
                <g key={crater}>
                  <circle cx={x} cy={y} r={r} fill={shade(base, 34)} />
                  <circle cx={x + r * 0.2} cy={y + r * 0.2} r={r * 0.8} fill={shade(base, 16)} />
                </g>
              );
            })
          : null}
        {kind === 3
          ? Array.from({ length: 6 }, (_, land) => {
              const x = 40 + random() * 110;
              const y = 45 + random() * 100;
              const s = 14 + random() * 20;
              return (
                <path
                  key={land}
                  d={`M${x} ${y}c${s} ${-s} ${s * 2} ${-s * 0.3} ${s * 1.6} ${s * 0.7}s${-s * 0.4} ${s * 1.1} ${-s * 1.1} ${s * 0.8}s${-s * 1.2} ${-s * 0.4} ${-s * 0.5} ${-s * 1.5}z`}
                  fill={other}
                />
              );
            })
          : null}
        <rect width="200" height="200" fill={`url(#${id}s)`} />
      </g>
      {kind === 1 ? (
        <path d="M100 100m-98 0a98 26 0 0 0 196 0" transform="rotate(-18 100 100)" fill="none" stroke={other} strokeWidth="11" />
      ) : null}
      {kind === 2 ? <circle cx="172" cy="52" r="11" fill={lighten(other, 20)} /> : null}
    </svg>
  );
}

export function Astronaut({ className }: { className?: string }) {
  const suit = "#f1f3f8";
  const fold = "#c3cadb";
  return (
    <svg aria-hidden viewBox="0 0 240 280" className={className}>
      <path d="M150 190c50 10 40 60 82 58" fill="none" stroke={fold} strokeWidth="4" />
      <rect x="66" y="112" width="104" height="88" rx="22" fill={fold} />
      <path d="M84 132c-34-2-50-24-60-46" fill="none" stroke={suit} strokeWidth="28" strokeLinecap="round" />
      <path d="M152 134c30 8 40 28 42 52" fill="none" stroke={suit} strokeWidth="28" strokeLinecap="round" />
      <circle cx="22" cy="80" r="16" fill={C1} />
      <circle cx="195" cy="194" r="16" fill={C1} />
      <path d="M98 200c-4 24-14 32-26 48" fill="none" stroke={suit} strokeWidth="32" strokeLinecap="round" />
      <path d="M138 200c6 22 14 34 12 52" fill="none" stroke={suit} strokeWidth="32" strokeLinecap="round" />
      <path d="M54 244l34 20-10 14-34-18z" fill={C1} />
      <path d="M132 252h38v18h-38z" fill={C1} />
      <rect x="78" y="116" width="80" height="96" rx="28" fill={suit} />
      <rect x="94" y="152" width="48" height="32" rx="7" fill={fold} />
      <circle cx="106" cy="163" r="4.5" fill={C2} />
      <circle cx="119" cy="163" r="4.5" fill={C1} />
      <rect x="101" y="173" width="33" height="5" rx="2.5" fill={C3} />
      <circle cx="118" cy="72" r="56" fill={suit} />
      <rect x="74" y="40" width="88" height="66" rx="32" fill="#161a2b" />
      <path d="M84 72c0-14 9-24 24-25" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      <circle cx="140" cy="86" r="7" fill={C1} opacity="0.9" />
      <circle cx="62" cy="72" r="10" fill={C1} />
    </svg>
  );
}

/* ----------------------------------- City ---------------------------------- */

const TILE = 66;
const at = (i: number, j: number) => ({ x: 600 + (i - j) * TILE, y: 215 + (i + j) * (TILE / 2) });

function Windows({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: string }) {
  const random = seeded(seed);
  const rows = Math.floor((h - 16) / 20);
  const lit = "#ffe9a8";
  return Array.from({ length: Math.max(0, rows) * 3 }, (_, index) => {
    const u = 8 + (index % 3) * ((w - 10) / 3);
    const v = 16 + Math.floor(index / 3) * 20;
    const wide = (w - 10) / 3 - 7;
    return (
      <g key={index}>
        <path d={`M${x - w + u} ${y + u / 2 - v}v-10l${wide} ${wide / 2}v10z`} fill={random() > 0.45 ? lit : "rgba(0,0,0,.35)"} />
        <path d={`M${x + w - u} ${y + u / 2 - v}v-10l${-wide} ${wide / 2}v10z`} fill={random() > 0.6 ? lit : "rgba(0,0,0,.35)"} />
      </g>
    );
  });
}

function Tree({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  const leaf = mix(C1, 45, "#2f8f57");
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="4" cy="2" rx="14" ry="6" fill="black" opacity="0.18" />
      <rect x="-2" y="-12" width="4" height="13" fill="#7a5237" />
      <circle cy="-22" r="13" fill={shade(leaf, 18)} />
      <circle cx="-4" cy="-26" r="9" fill={lighten(leaf, 12)} />
    </g>
  );
}

const lots: Array<[number, number]> = [
  [3, 3],
  [5, 1],
  [1, 5],
  [3, 1],
  [1, 3],
  [5, 5],
  [1, 1],
  [5, 3],
  [3, 5]
];

/** Isometric town. Each named building links to its project. */
export function CityScene({ projects }: { projects: ProjectView[] }) {
  const ground = mix(C1, 30, BG);
  const road = mix("hsl(var(--foreground))", 22, BG);
  const most = Math.max(1, ...projects.map((project) => project.stars));

  const cells = Array.from({ length: 49 }, (_, index) => ({ i: index % 7, j: Math.floor(index / 7) })).sort(
    (a, b) => a.i + a.j - (b.i + b.j)
  );
  const corner = [at(-0.5, -0.5), at(6.5, -0.5), at(6.5, 6.5), at(-0.5, 6.5)];
  const slab = corner.map((point) => `${point.x} ${point.y}`).join("L");

  const buildings = lots
    .map(([i, j], index) => {
      const project = projects[index];
      const height = project ? 110 + Math.sqrt(project.stars / most) * 120 : 34 + ((i * 7 + j * 13) % 4) * 11;
      return { ...at(i, j), i, j, project, height, color: palette[index % 3] };
    })
    .sort((a, b) => a.i + a.j - (b.i + b.j));

  return (
    <svg viewBox="60 -80 1080 800" role="group" aria-label="City map of projects" className="block h-auto w-full min-w-[720px]">
      {/* Slab */}
      <path
        d={`M${corner[3].x} ${corner[3].y}L${corner[2].x} ${corner[2].y}L${corner[1].x} ${corner[1].y}v46L${corner[2].x} ${corner[2].y + 46}L${corner[3].x} ${corner[3].y + 46}z`}
        fill={shade(ground, 45)}
      />
      <path
        d={`M${corner[2].x} ${corner[2].y}L${corner[1].x} ${corner[1].y}v46L${corner[2].x} ${corner[2].y + 46}z`}
        fill={shade(ground, 60)}
      />
      <path d={`M${slab}z`} fill={road} />

      {/* Lots and lane marks */}
      {cells.map(({ i, j }) => {
        const { x, y } = at(i, j);
        if (i % 2 === 1 && j % 2 === 1) {
          const s = TILE * 1.32;
          return (
            <path key={`${i}-${j}`} d={`M${x - s} ${y}l${s} ${-s / 2}l${s} ${s / 2}l${-s} ${s / 2}z`} fill={lighten(ground, 8)} />
          );
        }
        if (i % 2 === 0 && j % 2 === 0) return null;
        const run = i % 2 === 0 ? -1 : 1;
        return (
          <path key={`${i}-${j}`} d={`M${x - 16 * run} ${y - 8}l${32 * run} 16`} stroke="white" strokeWidth="3" opacity="0.55" />
        );
      })}

      <g className="city-car">
        <IsoBlock x={at(2, -0.3).x} y={at(2, -0.3).y} w={13} h={9} color={C2} />
        <IsoBlock x={at(2, -0.3).x} y={at(2, -0.3).y - 9} w={8} h={7} color="#dfe8f5" />
      </g>

      {buildings.map(({ x, y, project, height, color, i, j }) => {
        const trees = (
          <>
            <Tree x={x - 62} y={y + 6} size={0.9} />
            <Tree x={x + 60} y={y + 8} size={0.75} />
            <Tree x={x + 6} y={y + 42} size={0.85} />
          </>
        );
        if (!project) {
          return (
            <g key={`${i}-${j}`}>
              <IsoBlock x={x} y={y} w={34} h={height} color={mix(color, 45, "#cfd6e2")} />
              <Windows x={x} y={y} w={34} h={height} seed={`${i}${j}`} />
              {trees}
            </g>
          );
        }
        const name = project.title.length > 20 ? `${project.title.slice(0, 19)}…` : project.title;
        const width = name.length * 10.5 + 30;
        const top = y - height - 74;
        return (
          <a key={project.id} href={`#project-${project.id}`} className="city-building outline-none">
            <IsoBlock x={x} y={y} w={46} h={height} color={color} />
            <Windows x={x} y={y} w={46} h={height} seed={project.title} />
            <IsoBlock x={x} y={y - height} w={24} h={15} color={lighten(color, 12)} />
            {trees}
            <path d={`M${x} ${y - height - 20}V${top + 30}`} stroke="hsl(var(--foreground))" strokeWidth="3" />
            <rect
              x={x - width / 2}
              y={top}
              width={width}
              height="36"
              rx="18"
              fill={BG}
              stroke="hsl(var(--foreground))"
              strokeWidth="2.5"
            />
            <text
              x={x}
              y={top + 24}
              textAnchor="middle"
              fontSize="18"
              fontWeight="700"
              fill="hsl(var(--foreground))"
              className="font-heading"
            >
              {name}
            </text>
          </a>
        );
      })}
    </svg>
  );
}

export function Clouds() {
  return [
    { top: "12%", width: 190, seconds: 90, start: "8%" },
    { top: "30%", width: 120, seconds: 120, start: "62%" },
    { top: "6%", width: 150, seconds: 105, start: "80%" }
  ].map((cloud, index) => (
    <svg
      key={index}
      aria-hidden
      viewBox="0 0 200 80"
      overflow="visible"
      className="cloud absolute"
      style={{ top: cloud.top, left: cloud.start, width: cloud.width, animationDuration: `${cloud.seconds}s` }}
    >
      <path
        d="M30 72a24 24 0 0 1 2-48 38 38 0 0 1 70-8 30 30 0 0 1 50 14 21 21 0 0 1 18 42z"
        fill={mix("white", 78, BG)}
        opacity="0.85"
      />
    </svg>
  ));
}

/* ---------------------------------- Shapes --------------------------------- */

/** Still life of solid forms, lit from the top left. */
export function Shapes({ className }: { className?: string }) {
  const id = useId();
  const solid = (name: string, color: string) => (
    <>
      <radialGradient id={`${id}${name}`} cx="0.32" cy="0.26" r="0.9">
        <stop offset="0" stopColor={lighten(color, 55)} />
        <stop offset="0.42" stopColor={color} />
        <stop offset="1" stopColor={shade(color, 58)} />
      </radialGradient>
      <linearGradient id={`${id}${name}t`} x1="0" x2="1">
        <stop offset="0" stopColor={shade(color, 18)} />
        <stop offset="0.28" stopColor={lighten(color, 45)} />
        <stop offset="0.6" stopColor={color} />
        <stop offset="1" stopColor={shade(color, 52)} />
      </linearGradient>
    </>
  );
  const fill = (name: string) => `url(#${id}${name})`;

  return (
    <svg aria-hidden viewBox="0 0 720 720" className={className} overflow="visible">
      <defs>
        {solid("a", C1)}
        {solid("b", C2)}
        {solid("c", C3)}
        <filter id={`${id}blur`} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      {/* Arch */}
      <path d="M150 620V310a200 200 0 0 1 400 0v310H450V310a100 100 0 0 0-200 0v310z" fill={fill("ct")} />
      <path d="M250 620V310a100 100 0 0 1 200 0v14a100 100 0 0 0-176 0v296z" fill={shade(C3, 62)} />

      <g filter={`url(#${id}blur)`} fill="black" opacity="0.4">
        <ellipse cx="360" cy="630" rx="300" ry="18" />
      </g>

      {/* Column */}
      <path d="M520 400v216a75 26 0 0 0 150 0V400z" fill={fill("bt")} />
      <ellipse cx="595" cy="400" rx="75" ry="26" fill={lighten(C2, 38)} />
      <g className="float-slow">
        <circle cx="595" cy="310" r="72" fill={fill("a")} />
      </g>

      {/* Steps */}
      <IsoBlock x={150} y={610} w={110} h={34} color={C2} />
      <IsoBlock x={132} y={567} w={74} h={34} color={C1} />
      <IsoBlock x={120} y={526} w={40} h={34} color={C3} />

      {/* Cone */}
      <path d="M350 392l88 214a88 26 0 0 1-176 0z" fill={fill("at")} />

      {/* Ring */}
      <g className="float-slower">
        <g transform="rotate(-24 178 262)">
          <ellipse cx="178" cy="262" rx="92" ry="92" fill="none" stroke={fill("bt")} strokeWidth="46" />
          <path d="M100 232a84 84 0 0 1 70-54" fill="none" stroke="white" strokeWidth="9" strokeLinecap="round" opacity="0.5" />
        </g>
      </g>

      {/* Small accents */}
      <g className="float-slow">
        <circle cx="470" cy="92" r="34" fill={fill("b")} />
        <path d="M610 96l54 30-4 62-54 30-52-34 4-62z" fill={fill("c")} />
      </g>
      <circle cx="444" cy="600" r="34" fill={fill("c")} />
    </svg>
  );
}

/** Perspective grid, sun and skyline behind the arcade. */
export function Synthwave() {
  const id = useId();
  const random = seeded("skyline");
  return (
    <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`${id}sun`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={C2} />
          <stop offset="1" stopColor={C1} />
        </linearGradient>
        <linearGradient id={`${id}sky`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={BG} />
          <stop offset="1" stopColor={mix(C3, 48, BG)} />
        </linearGradient>
        <mask id={`${id}cut`}>
          <rect width="1440" height="900" fill="white" />
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <rect key={index} y={430 + index * 34} width="1440" height={5 + index * 4} fill="black" />
          ))}
        </mask>
      </defs>
      <rect width="1440" height="640" fill={`url(#${id}sky)`} />
      <circle cx="430" cy="440" r="230" fill={`url(#${id}sun)`} mask={`url(#${id}cut)`} opacity="0.85" />
      {Array.from({ length: 34 }, (_, index) => {
        const height = 40 + random() * 150;
        return <rect key={index} x={index * 43 - 6} y={640 - height} width={38} height={height} fill={mix(C3, 26, BG)} />;
      })}
      <rect y="640" width="1440" height="260" fill={mix(C3, 14, BG)} />
      <g stroke={C1} strokeWidth="2" opacity="0.7">
        <path d="M0 640H1440" strokeWidth="4" />
        {Array.from({ length: 31 }, (_, index) => (
          <path key={index} d={`M${720 + (index - 15) * 60} 640L${720 + (index - 15) * 300} 900`} />
        ))}
        {[12, 30, 56, 92, 140, 202].map((offset) => (
          <path key={offset} d={`M0 ${640 + offset}H1440`} />
        ))}
      </g>
    </svg>
  );
}
