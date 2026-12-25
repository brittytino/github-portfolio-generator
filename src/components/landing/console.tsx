"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, type ComponentType, type CSSProperties } from "react";

import { TemplateThumbnail } from "@/components/portfolio/template-thumbnail";
import { hexToHsl } from "@/lib/color";
import { DEMO_PALETTES, getPalette, TEMPLATES, type TemplateId } from "@/lib/templates";
import { cn } from "@/lib/utils";

const skills = ["Go", "TypeScript", "PostgreSQL", "Redis", "Docker", "GraphQL", "React", "Python"];
const houses = [
  { id: "1", title: "Tidewatch", description: "Harbour sensor readings in one dashboard." },
  { id: "2", title: "Quillbox", description: "A plain-text notebook that syncs through Git." },
  { id: "3", title: "Parcel Atlas", description: "Route planner for bike couriers." },
  { id: "4", title: "pgquiet", description: "Finds the Postgres indexes nobody uses." }
];

/* The real games from the templates. Each one is downloaded only when its cartridge goes in. */
const Racer = dynamic(() => import("@/components/portfolio/games/racer-game").then((game) => game.RacerGame), { ssr: false });
const Tower = dynamic(() => import("@/components/portfolio/games/tower-game").then((game) => game.TowerGame), { ssr: false });
const Village = dynamic(() => import("@/components/portfolio/games/village-game").then((game) => game.VillageGame), { ssr: false });
const Garden = dynamic(() => import("@/components/portfolio/games/garden-game").then((game) => game.GardenGame), { ssr: false });
const Quest = dynamic(() => import("@/components/portfolio/games/runner-game").then((game) => game.RunnerGame), { ssr: false });

const cartridges: Array<{ id: TemplateId; Game: ComponentType; color: string }> = [
  { id: "racer", Game: () => <Racer skills={skills} signs={houses.map((house) => house.title)} />, color: "#ff5e5e" },
  { id: "tower", Game: () => <Tower skills={skills} />, color: "#19b5d8" },
  { id: "village", Game: () => <Village houses={houses} />, color: "#37b862" },
  { id: "garden", Game: () => <Garden skills={skills} />, color: "#e277ae" },
  { id: "quest", Game: () => <Quest skills={skills} />, color: "#ff8a2b" }
];

const pad = "absolute grid place-items-center bg-[#1b1238] text-white transition-[filter] hover:brightness-150 active:brightness-75";

/** Handheld console that runs the template games. Portrait on phones, landscape on wide screens. */
export function Console() {
  const [index, setIndex] = useState(0);
  const { id, Game, color } = cartridges[index];
  const template = TEMPLATES.find((item) => item.id === id)!;
  const palette = DEMO_PALETTES[id];
  const [second, third] = getPalette(palette).accents.map(hexToHsl);
  const go = (move: number) => setIndex((index + move + cartridges.length) % cartridges.length);

  return (
    <div className="relative mx-auto max-w-[1180px]">
      {/* Cartridge sticking out of its slot */}
      <div key={id} aria-hidden className="mx-auto -mb-3 w-[46%] max-w-[330px] animate-in slide-in-from-top-10 fade-in duration-300">
        <div className="rounded-t-2xl px-4 pb-6 pt-3" style={{ background: color }}>
          <div className="mx-auto mb-2 h-1.5 w-1/2 rounded-full bg-black/25" />
          <p className="truncate rounded-md bg-white px-3 py-1.5 text-center font-heading text-sm text-[#1b1238] md:text-lg">{template.name}</p>
        </div>
      </div>

      <div className="relative grid gap-x-6 rounded-[2.5rem] border-b-[14px] border-black/25 bg-[var(--shell)] p-4 shadow-[inset_0_6px_0_rgba(255,255,255,.25)] md:grid-cols-[150px_1fr_150px] md:items-center md:rounded-[7rem] md:p-6 lg:grid-cols-[190px_1fr_190px]">
        <div className="col-span-2 md:order-2 md:col-span-1">
          <div className="rounded-3xl bg-[#1b1238] p-3 md:p-4">
            <div
              className={cn("relative aspect-[4/5] overflow-hidden rounded-xl bg-black sm:aspect-[16/11]", `theme-${palette}`)}
              style={{ "--accent-2": second, "--accent-3": third } as CSSProperties}
            >
              <TemplateThumbnail id={id} className="absolute inset-0 aspect-auto h-full blur-md" />
              <div key={id} className="absolute inset-0 text-foreground">
                <Game />
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto mt-5 h-32 w-32 md:order-1 md:mt-0 lg:h-40 lg:w-40">
          <button type="button" aria-label="Previous game" onClick={() => go(-1)} className={cn(pad, "left-0 top-1/3 h-1/3 w-1/2 justify-start rounded-l-xl pl-3")}>
            <svg aria-hidden viewBox="0 0 10 12" className="h-4 w-4 fill-current"><path d="M10 0v12L0 6z" /></svg>
          </button>
          <button type="button" aria-label="Next game" onClick={() => go(1)} className={cn(pad, "right-0 top-1/3 h-1/3 w-1/2 justify-end rounded-r-xl pr-3")}>
            <svg aria-hidden viewBox="0 0 10 12" className="h-4 w-4 fill-current"><path d="M0 0v12l10-6z" /></svg>
          </button>
          <span aria-hidden className="pointer-events-none absolute left-1/3 top-0 h-full w-1/3 rounded-xl bg-[#1b1238]" />
          <span aria-hidden className="pointer-events-none absolute left-[42%] top-[42%] h-[16%] w-[16%] rounded-full bg-white/15" />
        </div>

        <div className="mt-5 flex flex-col items-center justify-center md:order-3 md:mt-0">
          <Link
            href={`/templates/${id}`}
            prefetch={false}
            className="grid h-24 w-24 place-items-center rounded-full border-b-8 border-black/30 bg-[#ff5e5e] text-center font-heading text-lg leading-none text-[#1b1238] transition-transform hover:scale-105 active:translate-y-1 lg:h-32 lg:w-32 lg:text-2xl"
          >
            Open
            <span className="sr-only">the {template.name} template</span>
          </Link>
          <div aria-hidden className="mt-7 hidden gap-2 md:flex">
            {[0, 1, 2, 3].map((slot) => (
              <span key={slot} className="h-12 w-2 rotate-[18deg] rounded-full bg-black/30" />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-5 text-center font-medium">
        Now playing: <strong>{template.name}</strong>. Use the left and right buttons to swap games.
      </p>
    </div>
  );
}
