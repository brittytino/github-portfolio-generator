"use client";

import { C1, C2, C3, lighten, shade } from "@/components/portfolio/art/colors";
import { cn } from "@/lib/utils";

export function Chest({ open, className }: { open?: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 190" className={className}>
      <ellipse cx="100" cy="178" rx="92" ry="11" fill="black" opacity="0.35" />
      {open ? <path d="M30 96L-6 0h212l-36 96z" fill="#ffe58a" opacity="0.28" /> : null}
      <g className="transition-transform duration-300" style={{ transform: open ? "translateY(-26px) rotate(-7deg)" : undefined, transformOrigin: "20px 96px" }}>
        <path d="M14 96V72c0-34 24-52 52-52h68c28 0 52 18 52 52v24z" fill="#a5612f" />
        <path d="M14 96V72c0-34 24-52 52-52h12C52 24 38 46 38 72v24z" fill="#c67d42" />
        <path d="M14 82h172v14H14zM44 28l14-6v74H44zM142 22l14 6v68h-14z" fill="#ffcf4a" />
      </g>
      {open ? (
        <g>
          <path d="M20 98h160v12H20z" fill="#3a1d0e" />
          <path d="M52 100l16-24 18 24z" fill={C1} />
          <path d="M80 100l22-34 22 34z" fill={C2} />
          <path d="M80 100l22-34v34z" fill={lighten(C2, 35)} />
          <path d="M116 100l16-22 18 22z" fill={C3} />
          {[34, 62, 128, 160].map((x) => (
            <circle key={x} cx={x} cy="98" r="10" fill="#ffd84d" stroke="#c8951d" strokeWidth="3" />
          ))}
        </g>
      ) : null}
      <path d="M14 102h172v64c0 6-4 10-10 10H24c-6 0-10-4-10-10z" fill="#8a4c23" />
      <path d="M14 102h172v13H14zM44 102h14v74H44zM142 102h14v74h-14z" fill="#ffcf4a" />
      <path d="M58 128h84M58 150h84" stroke="#6d3a19" strokeWidth="4" />
      <rect x="83" y="92" width="34" height="38" rx="6" fill="#ffe08a" stroke="#c8951d" strokeWidth="4" />
      <path d="M100 104a6 6 0 0 1 3 11v7h-6v-7a6 6 0 0 1 3-11z" fill="#5a3413" />
    </svg>
  );
}

/** Stone hall with torches. */
export function Dungeon() {
  const bricks = Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 13 }, (_, col) => ({ x: col * 124 - (row % 2) * 62, y: row * 74, tone: (row * 7 + col * 5) % 6 }))
  ).flat();
  return (
    <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      <path fill="#1c1a33" d="M0 0h1440v900H0z" />
      {bricks.map(({ x, y, tone }) => (
        <rect key={`${x}-${y}`} x={x + 3} y={y + 3} width="118" height="68" rx="7" fill={["#2b2850", "#302c58", "#272449", "#343060", "#2b2850", "#2e2a55"][tone]} />
      ))}
      <path d="M0 640h1440v260H0z" fill="#3b3059" />
      <path d="M0 640h1440v14H0z" fill="#54457d" />
      <path d="M720 640L560 900M720 640l160 260M720 640L240 900M720 640l480 260M720 640L-140 900M720 640l860 260M0 706h1440M0 792h1440" stroke="#2c2347" strokeWidth="5" />
      {[150, 1290].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M-70 0h140v640H-70z" fill="#3d386c" />
          <path d="M-70 0h26v640h-26z" fill="#4b4583" />
          <path d="M-88 590H88v56H-88z" fill="#4b4583" />
        </g>
      ))}
      {[165, 1275].map((x) => (
        <g key={x} transform={`translate(${x} 330)`}>
          <circle r="190" fill="#ffb03a" opacity="0.1" />
          <circle r="110" fill="#ffb03a" opacity="0.16" />
          <path d="M-9 20H9L5 110H-5z" fill="#7a4a27" />
          <path d="M-20 16h40l-6 20h-28z" fill="#ffcf4a" />
          <g className="flame">
            <path d="M0-62c8 24 30 34 24 62a24 20 0 0 1-48 0c-4-22 18-32 24-62z" fill="#ff7a2f" />
            <path d="M0-30c4 14 15 20 12 34a12 11 0 0 1-24 0c-2-12 8-18 12-34z" fill="#ffe27a" />
          </g>
        </g>
      ))}
      <g fill="#ffd84d" stroke="#c8951d" strokeWidth="4">
        {[70, 112, 92, 1330, 1372, 1350, 1290].map((x, index) => (
          <ellipse key={x} cx={x} cy={index % 3 === 2 ? 804 : 826} rx="25" ry="11" />
        ))}
      </g>
    </svg>
  );
}

export function Bug({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={className}>
      <path d="M30 46L10 32M26 66H4M32 86L14 104M90 46l20-14M94 66h22M88 86l18 18M48 24L36 6M72 24L84 6" stroke="#151225" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="60" cy="70" rx="36" ry="40" fill={C2} />
      <path d="M60 34v76" stroke={shade(C2, 45)} strokeWidth="6" />
      <circle cx="42" cy="70" r="7" fill={shade(C2, 45)} />
      <circle cx="78" cy="70" r="7" fill={shade(C2, 45)} />
      <circle cx="47" cy="92" r="6" fill={shade(C2, 45)} />
      <circle cx="74" cy="92" r="6" fill={shade(C2, 45)} />
      <path d="M32 42a28 24 0 0 1 56 0z" fill="#151225" />
      <circle cx="49" cy="32" r="8" fill="white" />
      <circle cx="71" cy="32" r="8" fill="white" />
      <circle cx="51" cy="34" r="4" fill="#151225" />
      <circle cx="69" cy="34" r="4" fill="#151225" />
    </svg>
  );
}

export function Butterfly({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={className}>
      <path d="M58 58C44 14 4 12 8 44c2 18 26 22 50 18zM62 58c14-44 54-46 50-14-2 18-26 22-50 18z" fill={C3} />
      <path d="M58 62C30 64 14 84 28 100s30-10 30-34zM62 62c28 2 44 22 30 38s-30-10-30-34z" fill={lighten(C3, 35)} />
      <circle cx="28" cy="40" r="8" fill="white" opacity="0.8" />
      <circle cx="92" cy="40" r="8" fill="white" opacity="0.8" />
      <path d="M60 40v52M60 42L48 20M60 42l12-22" stroke="#151225" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function Vinyl({ spinning, className }: { spinning?: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={cn("vinyl", className)} style={{ animationPlayState: spinning ? "running" : "paused" }}>
      <circle cx="100" cy="100" r="98" fill="#111019" />
      {[88, 78, 68, 58, 48].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#2c2a3c" strokeWidth="2" />
      ))}
      <path d="M100 100L38 24A98 98 0 0 1 74 6zM100 100l62 76a98 98 0 0 1-36 18z" fill="white" opacity="0.13" />
      <circle cx="100" cy="100" r="34" fill={C1} />
      <path d="M100 66a34 34 0 0 1 34 34h-34z" fill={C2} />
      <path d="M66 100a34 34 0 0 0 34 34v-34z" fill={C3} />
      <circle cx="100" cy="100" r="6" fill="#111019" />
    </svg>
  );
}
