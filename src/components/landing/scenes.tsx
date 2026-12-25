import type { ReactNode } from "react";

const INK = "#1b1238";

/** Three stops on the way to a live site, drawn as little islands. */
function Island({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 320 260" className="w-full">
      <path d="M20 176c0-34 62-56 140-56s140 22 140 56c0 20-20 30-44 38-10 26-40 14-52 30-14 18-46 14-58-4-14-18-44-2-58-28-32-6-68-14-68-36z" fill="#7c4a2d" />
      <path d="M20 172c0-32 62-54 140-54s140 22 140 54-62 38-140 38S20 204 20 172z" fill="#3fbf74" />
      <path d="M44 166c12-22 60-36 116-36 30 0 58 4 80 12-30-2-74 0-104 6-38 6-66 12-92 18z" fill="#6fdc93" />
      {children}
    </svg>
  );
}

export function ConnectIsland() {
  return (
    <Island>
      {/* An octopus in a cap plugs in */}
      <g fill="none" stroke="#6b4dff" strokeWidth="17" strokeLinecap="round">
        <path d="M122 142c-22 6-24 26-46 24M138 150c-6 18-20 18-24 32M174 150c6 18 20 18 24 32M190 140c26 4 24-26 48-24" />
      </g>
      <path d="M108 104c-4-44 20-68 50-68s54 24 50 68c-2 32-20 50-50 50s-48-18-50-50z" fill="#6b4dff" />
      <path d="M106 74c2-30 24-46 52-46s50 16 52 46z" fill="#ff5e5e" />
      <path d="M190 66h40c4 0 6 9 0 9h-44z" fill="#d93f47" />
      <circle cx="140" cy="100" r="13" fill="white" />
      <circle cx="176" cy="100" r="13" fill="white" />
      <circle cx="143" cy="102" r="6" fill={INK} />
      <circle cx="179" cy="102" r="6" fill={INK} />
      <path d="M150 124q8 8 16 0" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
      <g transform="translate(236 96)">
        <path d="M0 6h26v26H0z" fill="#ffb400" />
        <path d="M26 11h13M26 27h13" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g>
    </Island>
  );
}

export function PickIsland() {
  return (
    <Island>
      {/* A crane stacks project crates */}
      <path d="M70 172V26h150" fill="none" stroke="#ffb400" strokeWidth="12" strokeLinejoin="round" />
      <path d="M70 62l36-36M70 100L56 172M70 100l14 72" stroke="#ffb400" strokeWidth="8" />
      <path d="M196 28v34" stroke={INK} strokeWidth="5" />
      {[
        [168, 62, "#ff5e5e", "M10 16h34M10 28h22"],
        [132, 126, "#19b5d8", "M16 14l-8 9 8 9M38 14l8 9-8 9"],
        [190, 126, "#6b4dff", "M12 32l10-14 8 9 6-7 8 12z"]
      ].map(([x, y, color, mark]) => (
        <g key={String(mark)} transform={`translate(${x} ${y})`}>
          <path d="M0 0h54v46H0z" fill={String(color)} />
          <path d="M0 36h54v10H0z" fill="black" opacity="0.22" />
          <path d={String(mark)} fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </Island>
  );
}

export function PublishIsland() {
  return (
    <Island>
      {/* A flag on the finished castle */}
      <path d="M160 22v60" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M163 22h52l-13 14 13 14h-52z" fill="#ff5e5e" />
      <path d="M94 100h20v10h12v-10h20v10h28v-10h20v10h12v-10h20v72H94z" fill="#f4efff" />
      <path d="M134 104V74h12v10h8V74h12v10h8V74h12v30z" fill="#dcd2ff" />
      <path d="M94 150h132v22H94z" fill="#dcd2ff" />
      <path d="M144 172v-24a16 16 0 0 1 32 0v24z" fill={INK} />
      <path d="M108 122h14v16h-14zM198 122h14v16h-14z" fill="#ffb400" />
      <g transform="translate(236 128)">
        <path d="M22 26v26" stroke="#5b3524" strokeWidth="7" />
        <path d="M-8 0h58l12 14-12 14H-8z" fill="#ffb400" />
        <path d="M2 14h34" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g>
    </Island>
  );
}
