"use client";

import type { CSSProperties } from "react";

import { C1, C2, C3, lighten, seeded, shade } from "@/components/portfolio/art/colors";

export function Submarine({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 130" className={className}>
      <path d="M100 34V12h22" fill="none" stroke={shade(C2, 20)} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72 50l6-20h44l6 20z" fill={shade(C2, 12)} />
      <path d="M176 60l20-16v56l-20-16z" fill={shade(C2, 30)} />
      <rect x="10" y="44" width="172" height="66" rx="33" fill={C2} />
      <path d="M12 84c8 16 20 26 34 26h104c16 0 28-10 32-26z" fill={shade(C2, 26)} />
      <path d="M36 54h96" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      {[52, 94, 136].map((x) => (
        <g key={x}>
          <circle cx={x} cy="77" r="16" fill="#26324d" />
          <circle cx={x} cy="77" r="11" fill="#a9ecff" />
          <path d={`M${x - 7} 74a8 8 0 0 1 7-6`} stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

export function Fish({ color = C1, className, style }: { color?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 120 70" className={className} style={style}>
      <path d="M84 35l32-24c-6 16-6 32 0 48z" fill={shade(color, 22)} />
      <path d="M40 14c8-14 26-14 34-4L62 20z" fill={shade(color, 22)} />
      <path d="M4 36C20 8 66 4 92 35 66 66 20 64 4 36z" fill={color} />
      <path d="M44 10c10 14 10 38 0 52M62 13c8 14 8 32 0 44" stroke={lighten(color, 55)} strokeWidth="7" fill="none" />
      <circle cx="24" cy="30" r="7" fill="white" />
      <circle cx="22" cy="31" r="3.5" fill="#111" />
    </svg>
  );
}

export function Jellyfish({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 170" className={className}>
      <g fill="none" stroke={lighten(C3, 30)} strokeWidth="6" strokeLinecap="round" opacity="0.85">
        <path d="M30 70c-12 26 12 44-2 76M50 72c-8 30 12 46 0 86M70 72c10 28-10 48 2 84M90 70c12 26-8 46 4 74" />
      </g>
      <path d="M8 74C6 20 40 6 60 6s54 14 52 68c-8 8-16-4-26 2s-16 6-26 0-16-6-26 0-18 6-26-2z" fill={C3} />
      <path d="M28 46c2-14 10-22 22-26" stroke="white" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.6" />
      <circle cx="46" cy="52" r="5" fill="#1a1030" />
      <circle cx="76" cy="52" r="5" fill="#1a1030" />
      <path d="M54 60q7 7 14 0" stroke="#1a1030" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Octopus({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 180 160" className={className}>
      <g fill="none" stroke={shade(C2, 14)} strokeWidth="18" strokeLinecap="round">
        <path d="M58 88C40 120 20 104 14 130M76 98c-6 28-22 28-26 52M104 98c6 28 22 28 26 52M122 88c18 32 38 16 44 42" />
      </g>
      <path d="M40 74C36 26 62 8 90 8s54 18 50 66c-2 26-22 38-50 38S42 100 40 74z" fill={C2} />
      <circle cx="70" cy="66" r="15" fill="white" />
      <circle cx="110" cy="66" r="15" fill="white" />
      <circle cx="73" cy="68" r="7" fill="#111" />
      <circle cx="107" cy="68" r="7" fill="#111" />
      <path d="M80 90q10 9 20 0" stroke="#111" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M60 34c4-8 10-12 18-14" stroke="white" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export function Anglerfish({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 220 160" className={className}>
      <path d="M96 44C92 8 54 2 34 30" fill="none" stroke="#5a6b8a" strokeWidth="6" strokeLinecap="round" />
      <circle cx="32" cy="36" r="26" fill="#fff6b0" opacity="0.3" />
      <circle cx="32" cy="36" r="11" fill="#fff6b0" />
      <path d="M176 88l38-34c-6 24-6 46 0 70z" fill="#33435f" />
      <path d="M30 96C44 44 120 26 184 88c-50 70-134 66-154 8z" fill="#46597b" />
      <path d="M30 96c22-6 58-4 78 8-14 26-52 26-66 14z" fill="#141b2c" />
      <path d="M38 95l7 15 7-16 8 17 8-16 9 16 8-13 9 12 6-8" fill="none" stroke="white" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="104" cy="70" r="13" fill="white" />
      <circle cx="101" cy="71" r="6" fill="#111" />
    </svg>
  );
}

export function Seahorse({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 110 190" className={className}>
      <path d="M70 60c30 12 26 38 4 44" fill={lighten(C1, 35)} />
      <path d="M58 40c32 24 24 62 6 82-16 18-16 46 6 46 16 0 18-22 4-24" fill="none" stroke={C1} strokeWidth="27" strokeLinecap="round" />
      <path d="M62 36L10 50" stroke={C1} strokeWidth="15" strokeLinecap="round" />
      <circle cx="60" cy="36" r="25" fill={C1} />
      <path d="M48 14l6-12 8 11 11-8 1 15 13 2-7 12" fill={shade(C1, 24)} />
      <circle cx="54" cy="33" r="7" fill="white" />
      <circle cx="52" cy="34" r="3.5" fill="#111" />
      <path d="M58 78l22 6M58 94l18 6M52 112l16 6" stroke={shade(C1, 26)} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** Surface: sky, sun, boat, waves and light shafts. */
export function SeaSurface() {
  return (
    <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full">
      <circle cx="1130" cy="96" r="58" fill="#fff3c4" />
      <g fill="white" opacity="0.8">
        <path d="M180 120a26 26 0 0 1 4-52 42 42 0 0 1 78-8 32 32 0 0 1 52 18 21 21 0 0 1 16 42zM760 92a18 18 0 0 1 2-36 30 30 0 0 1 56-6 22 22 0 0 1 38 14 14 14 0 0 1 10 28z" />
      </g>
      <g className="float-slow">
        <path d="M980 196V92l76 92z" fill="white" />
        <path d="M970 196v-84l-44 74z" fill={C2} />
        <path d="M898 200h176l-26 40H928z" fill="#8a4b2f" />
        <path d="M898 200h176l-6 10H904z" fill="#b8683f" />
      </g>
      <path d="M0 232q45-20 90 0t90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0V900H0z" fill="#1fa7d8" />
      <path d="M0 262q45-18 90 0t90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0V900H0z" fill="#1790c4" />
      <path d="M0 262V900h1440V262" fill="url(#sea-fade)" />
      <defs>
        <linearGradient id="sea-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0b6aa8" stopOpacity="0" />
          <stop offset="1" stopColor="#0b5c97" />
        </linearGradient>
      </defs>
      <g fill="white" opacity="0.09">
        <path d="M250 270l120 0-90 630H20zM620 270h90l40 630H470zM1010 270h130l210 630h-220z" />
      </g>
    </svg>
  );
}

export function School({ className }: { className?: string }) {
  const random = seeded("school of fish");
  return (
    <div aria-hidden className={className}>
      {Array.from({ length: 9 }, (_, index) => (
        <Fish
          key={index}
          color={[C1, C2, C3][index % 3]}
          className={`swim absolute w-14 md:w-20 ${index > 4 ? "hidden md:block" : ""}`}
          style={{ top: `${Math.round(random() * 90)}%`, animationDelay: `${-index * 7}s`, animationDuration: `${34 + index * 5}s` }}
        />
      ))}
    </div>
  );
}

export function SeaBed({ className }: { className?: string }) {
  const random = seeded("coral garden");
  return (
    <svg aria-hidden viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" className={className}>
      <path d="M0 190c200-60 420-40 700 0s520 10 740-40v150H0z" fill="#0a2a4c" />
      {Array.from({ length: 16 }, (_, index) => {
        const x = Math.round(index * 94 + random() * 50);
        const h = Math.round(60 + random() * 110);
        const color = [C1, C2, C3][index % 3];
        return index % 2 ? (
          <path key={index} d={`M${x} 262c-26-${h / 3} 24-${h / 2} 0-${h}M${x + 20} 262c-20-${h / 4} 22-${h / 3} 4-${Math.round(h * 0.7)}`} fill="none" stroke={shade(color, 35)} strokeWidth="13" strokeLinecap="round" />
        ) : (
          <g key={index} stroke={shade(color, 15)} strokeWidth="15" strokeLinecap="round" fill="none">
            <path d={`M${x} 266v-${h}M${x} 230l-30-32v-26M${x} 212l30-28v-34`} />
          </g>
        );
      })}
      <path d="M0 246c240-34 480 20 760 0s460-24 680 0v54H0z" fill="#d9b77a" />
      <g transform="translate(1040 168)">
        <path d="M0 40c0-44 130-44 130 0z" fill="#8a4b2f" />
        <path d="M8 40h114l-6 14H14z" fill="#ffd84d" />
        <path d="M0 50h130v48H0z" fill="#a85c38" />
        <path d="M0 50h130v9H0zM56 46h18v26H56z" fill="#ffd84d" />
      </g>
    </svg>
  );
}
