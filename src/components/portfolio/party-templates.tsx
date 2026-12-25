import { Chakra_Petch, Grenze_Gotisch, Lilita_One, Rubik_Mono_One, Titan_One, Yeseva_One } from "next/font/google";
import type { CSSProperties } from "react";

import { BG, C1, C2, C3, lighten, mix, shade } from "@/components/portfolio/art/colors";
import { Bug, Chest, Dungeon, Vinyl } from "@/components/portfolio/art/props";
import { Name, Page, Portrait, Skill, span, Tech } from "@/components/portfolio/game-templates";
import { BeatGame } from "@/components/portfolio/games/beat-game";
import { BoardGame, type Tile } from "@/components/portfolio/games/board-game";
import { BugGame } from "@/components/portfolio/games/bug-game";
import { ChestGame } from "@/components/portfolio/games/chest-game";
import { GardenGame } from "@/components/portfolio/games/garden-game";
import { TowerGame } from "@/components/portfolio/games/tower-game";
import { Availability, ProjectLinks, textBlocks, type Wrap } from "@/components/portfolio/modern-templates";
import { ProjectImage, Stars, type TemplateProps } from "@/components/portfolio/sections";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { ProjectView } from "@/lib/portfolio-view";
import { cn } from "@/lib/utils";

/* Not preloaded: each file is fetched only on pages that use the font. */
const tower = Titan_One({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const beat = Rubik_Mono_One({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const board = Lilita_One({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const gothic = Grenze_Gotisch({ subsets: ["latin"], preload: false, variable: "--font-display" });
const garden = Yeseva_One({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const lab = Chakra_Petch({ subsets: ["latin"], weight: "700", preload: false, variable: "--font-display" });

const tones = [C1, C2, C3];

function ProjectText({ project, className }: { project: ProjectView; className?: string }) {
  return (
    <>
      <h3 className={cn("flex flex-wrap items-center gap-3 font-heading [overflow-wrap:anywhere]", className)}>
        {project.title}
        <span className="font-sans">
          <Stars count={project.stars} />
        </span>
      </h3>
      <p className="mt-2 leading-relaxed text-foreground/85">{project.description}</p>
      <Tech project={project} />
      <ProjectLinks project={project} />
    </>
  );
}

/* ---------------------------------- Tower ---------------------------------- */

export function TowerTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl md:text-6xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-2xl border-b-8 border-primary bg-surface p-7 md:p-9">{children}</div>
    </section>
  );

  return (
    <Page
      view={view}
      font={tower}
      hero={
        <header className="relative h-[94svh] min-h-[620px] overflow-hidden bg-[#0e5c74] text-white">
          <TowerGame skills={view.skills} />
          <div className="pointer-events-none absolute left-4 right-4 top-16 md:left-10 md:right-auto md:top-24 md:max-w-[46%]">
            <Portrait view={view} className="mb-5 hidden h-28 w-28 rounded-3xl border-4 border-white md:grid" />
            <h1 className="font-heading text-4xl leading-[0.98] [overflow-wrap:anywhere] [text-shadow:0_4px_0_rgba(0,0,0,.3)] md:text-7xl">
              <Name>{view.name}</Name>
            </h1>
            {view.headline ? <p className="mt-3 max-w-md font-medium [text-shadow:0_1px_8px_rgba(0,0,0,.5)] md:text-xl">{view.headline}</p> : null}
            <Availability view={view} />
          </div>
          <div className="absolute right-4 top-4 text-foreground md:right-10">
            <ThemeToggle />
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Foundations</h2>
            {/* Brick wall */}
            <ul className="flex flex-wrap gap-2">
              {view.skills.map((skill, index) => (
                <li key={skill} className="flex grow items-center justify-center gap-2.5 rounded-md border-b-4 border-black/25 px-5 py-3.5 font-semibold" style={{ background: mix(tones[index % 3], 48, BG) }}>
                  <Skill name={skill} className="h-5 w-5" />
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Floor by floor</h2>
            <div className="border-x-[10px] border-foreground/80 md:border-x-[18px]">
              {/* Roof with an antenna */}
              <div aria-hidden className="relative -mx-6 h-8 rounded-t-lg bg-foreground/80 md:-mx-9">
                <span className="absolute bottom-full right-[18%] h-14 w-1.5 bg-foreground/80" />
                <span className="absolute bottom-[calc(100%+3.2rem)] right-[calc(18%-5px)] h-4 w-4 rounded-full bg-primary" />
              </div>
              {view.projects.map((project, index) => (
                <article key={project.id} id={`project-${project.id}`} className="grid scroll-mt-10 items-center gap-7 border-b-[10px] border-foreground/80 p-5 md:grid-cols-2 md:border-b-[18px] md:p-9" style={{ background: mix(tones[index % 3], 24, BG) }}>
                  <div className={cn("rounded-lg border-8 border-white bg-white shadow-lg", index % 2 && "md:order-2")}>
                    <ProjectImage project={project} />
                  </div>
                  <div>
                    <p className="mb-2 font-heading text-lg text-foreground/70">Floor {view.projects.length - index}</p>
                    <ProjectText project={project} className="text-3xl md:text-4xl" />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )
      }}
    />
  );
}

/* ----------------------------------- Beat ---------------------------------- */

export function BeatTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-2xl uppercase leading-tight md:text-4xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-3xl bg-surface p-7 ring-1 ring-border md:p-9">{children}</div>
    </section>
  );
  const parts = ["Kick", "Clap", "Hat", "Bass", "Lead"];

  return (
    <Page
      view={view}
      font={beat}
      hero={
        <header className="relative overflow-hidden" style={{ background: C1 }}>
          {/* Sound waves */}
          <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
            {[1180, 1010, 850, 700, 560, 430, 310].map((r, index) => (
              <circle key={r} cx="1040" cy="470" r={r} fill={index % 2 ? shade(C1, 10 + index * 5) : C1} />
            ))}
            <path d="M0 900V700h40v-60h40v120h40V590h40v170h40v-90h40v130h40V620h40v180h40V700h40v110h40v-60h40v150z" fill={shade(C1, 50)} opacity="0.5" />
          </svg>
          <div className="absolute right-4 top-4 z-10 md:right-8">
            <ThemeToggle />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 md:px-8 lg:min-h-[94vh] lg:grid-cols-[1fr_1.05fr]">
            <div className="min-w-0 text-primary-foreground">
              <Portrait view={view} className="mb-7 h-28 w-28 rounded-full border-8 border-[#24213a]" />
              <h1 className="font-heading text-4xl uppercase leading-[1.02] [overflow-wrap:anywhere] md:text-6xl">
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-5 max-w-md text-xl font-semibold">{view.headline}</p> : null}
              {view.settings.availability ? (
                <div className="mt-4 w-fit rounded-full bg-background px-4 py-1 text-foreground">
                  <Availability view={view} />
                </div>
              ) : null}
            </div>
            <div className="min-w-0">
              <BeatGame tracks={parts.map((part, index) => view.skills[index] ?? part)} />
            </div>
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Mixtape</h2>
            {/* Cassettes */}
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {view.skills.map((skill, index) => (
                <li key={skill} className="min-w-0 rounded-xl p-2.5" style={{ background: tones[index % 3] }}>
                  <p className="truncate rounded-t-md bg-white px-2.5 py-1 text-sm font-bold text-neutral-900">{skill}</p>
                  <div className="flex items-center justify-around rounded-b-md bg-[#17152a] py-2 text-white">
                    <span aria-hidden className="h-6 w-6 rounded-full border-4 border-dashed border-white/80" />
                    <Skill name={skill} className="h-6 w-6" />
                    <span aria-hidden className="h-6 w-6 rounded-full border-4 border-dashed border-white/80" />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Records</h2>
            <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
              {view.projects.map((project) => (
                <article key={project.id} id={`project-${project.id}`} className="group scroll-mt-10">
                  <div className="relative mr-[22%]">
                    <span className="absolute right-0 top-[4%] aspect-square h-[92%] translate-x-[24%] transition-transform duration-500 group-hover:translate-x-[34%]">
                      <Vinyl spinning className="h-full w-full" />
                    </span>
                    <div className="relative overflow-hidden rounded-md shadow-2xl">
                      <ProjectImage project={project} className="aspect-square" />
                      <span aria-hidden className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 to-transparent" />
                    </div>
                  </div>
                  <div className="mt-6">
                    <ProjectText project={project} className="text-xl uppercase md:text-2xl" />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )
      }}
    />
  );
}

/* ---------------------------------- Board ---------------------------------- */

export function BoardTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-5xl md:text-7xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-[2rem] border-b-[10px] border-black/30 bg-surface p-7 ring-1 ring-border md:p-9">{children}</div>
    </section>
  );

  const star: Tile = { kind: "star", title: "Lucky star!", text: "Roll again, it is on the house." };
  const projects = view.projects.map((project): Tile => ({
    kind: "project",
    title: project.title,
    text: project.description,
    href: `#project-${project.id}`,
    face: <ProjectImage project={project} className="aspect-auto h-full w-full" />
  }));
  const skills = view.skills.map((skill): Tile => ({
    kind: "skill",
    title: skill,
    text: `${view.name.split(" ")[0]} works with this.`,
    face: <Skill name={skill} className="h-5 w-5 md:h-9 md:w-9" />
  }));
  // Every third square a project, then a star now and then, skills in between
  let nextSkill = 0;
  const tiles = Array.from({ length: 20 }, (_, index): Tile => {
    if (index === 0) return { kind: "start", title: "Back at the start", text: "Around we go again." };
    if (index % 6 === 5) return star;
    if (index % 3 === 1) return projects[((index - 1) / 3) % Math.max(1, projects.length)] ?? star;
    return skills[nextSkill++ % Math.max(1, skills.length)] ?? star;
  });

  return (
    <Page
      view={view}
      font={board}
      hero={
        <header className="relative overflow-hidden" style={{ background: mix(C2, 72, "#241a33") }}>
          <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill={mix(C2, 58, "#241a33")}>
            <path d="M0 0h360v225H0zM720 0h360v225H720zM360 225h360v225H360zM1080 225h360v225h-360zM0 450h360v225H0zM720 450h360v225H720zM360 675h360v225H360zM1080 675h360v225h-360z" />
          </svg>
          <div className="absolute right-4 top-4 z-20 md:right-8">
            <ThemeToggle />
          </div>
          <div className="relative mx-auto max-w-6xl px-3 pb-14 pt-24 md:px-8">
            <BoardGame
              tiles={tiles}
              pawn={
                <svg viewBox="0 0 60 80" className="w-full">
                  <path d="M12 70c0-22 10-24 12-34h12c2 10 12 12 12 34z" fill="#e5304b" />
                  <circle cx="30" cy="22" r="17" fill="#e5304b" />
                  <path d="M8 68h44v10H8z" fill="#a81a35" />
                  <circle cx="24" cy="16" r="5" fill="white" opacity="0.75" />
                </svg>
              }
            >
              <div className="flex max-w-full items-center justify-center gap-4">
                <Portrait view={view} className="hidden h-20 w-20 shrink-0 rounded-full border-4 border-[#241a33] md:grid" />
                <h1 className="min-w-0 font-heading text-3xl leading-none [overflow-wrap:anywhere] md:text-6xl">
                  <Name>{view.name}</Name>
                </h1>
              </div>
              {view.headline ? <p className="line-clamp-3 text-xs font-semibold md:text-lg">{view.headline}</p> : null}
            </BoardGame>
            {view.settings.availability ? (
              <div className="mx-auto mt-5 w-fit rounded-full bg-background px-5 py-1.5 text-foreground">
                <Availability view={view} />
              </div>
            ) : null}
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Tokens</h2>
            <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4">
              {view.skills.map((skill, index) => (
                <li key={skill} className="min-w-0 text-center text-sm font-semibold">
                  <span
                    className="mx-auto mb-2 grid aspect-square w-full max-w-[92px] place-items-center rounded-full border-4 border-dashed border-white/70 text-white"
                    style={{ background: shade(tones[index % 3], 18), boxShadow: `0 7px 0 ${shade(tones[index % 3], 45)}` }}
                  >
                    <Skill name={skill} />
                  </span>
                  <span className="mt-3 block truncate">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Property cards</h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {view.projects.map((project, index) => (
                <article
                  key={project.id}
                  id={`project-${project.id}`}
                  className="flex scroll-mt-10 flex-col rounded-2xl border-b-8 border-black/25 bg-[#fff6e0] p-3 text-[#241a33] shadow-xl transition-transform hover:-translate-y-2 hover:rotate-1"
                  style={{ "--foreground": "263 32% 15%", "--muted": "263 12% 38%" } as CSSProperties}
                >
                  <div className="rounded-lg px-4 py-5 text-center font-heading text-3xl leading-none text-white [overflow-wrap:anywhere]" style={{ background: shade(tones[index % 3], 24) }}>
                    <h3>{project.title}</h3>
                  </div>
                  <ProjectImage project={project} className="mt-3 rounded-lg" />
                  <div className="flex-1 px-2 pb-3 pt-4">
                    <Stars count={project.stars} />
                    <p className="mt-2 leading-relaxed">{project.description}</p>
                    <Tech project={project} />
                    <ProjectLinks project={project} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )
      }}
    />
  );
}

/* ---------------------------------- Vault ---------------------------------- */

export function VaultTemplate({ view }: TemplateProps) {
  const heading = "mb-5 font-heading text-6xl font-bold leading-none md:text-7xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      {/* Iron-bound panel */}
      <div className="relative rounded-md border-[6px] border-double border-primary/70 bg-surface p-7 md:p-9">{children}</div>
    </section>
  );

  return (
    <Page
      view={view}
      font={gothic}
      hero={
        <header className="relative overflow-hidden bg-[#1c1a33]">
          <Dungeon />
          <div className="absolute right-4 top-4 z-10 md:right-8">
            <ThemeToggle />
          </div>
          <div className="relative mx-auto flex min-h-[96svh] max-w-5xl flex-col items-center justify-between gap-10 px-4 pb-20 pt-16 text-center md:px-8">
            <div className="text-white">
              <Portrait view={view} className="mx-auto mb-4 h-24 w-24 rounded-full border-4 border-[#ffcf4a] md:h-32 md:w-32" />
              <h1 className="font-heading text-7xl font-bold leading-[0.85] [overflow-wrap:anywhere] [text-shadow:0_4px_0_#000,0_0_40px_rgba(255,190,70,.6)] md:text-9xl">
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-4 text-lg font-medium md:text-2xl">{view.headline}</p> : null}
              <Availability view={view} />
            </div>
            <div className="w-full">
              <ChestGame prizes={view.skills.length > 0 ? view.skills : ["the treasure"]} />
            </div>
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Gems</h2>
            <ul className="grid grid-cols-3 gap-5 sm:grid-cols-4">
              {view.skills.map((skill, index) => {
                const color = tones[index % 3];
                return (
                  <li key={skill} className="min-w-0 text-center text-sm font-semibold">
                    <span className="relative mx-auto block aspect-square max-w-[96px]">
                      <svg aria-hidden viewBox="0 0 100 100" className="h-full w-full">
                        <path d="M28 6h44l24 28-46 62L4 34z" fill={color} />
                        <path d="M28 6L4 34h26zM72 6l-2 28h26z" fill={shade(color, 22)} />
                        <path d="M28 6h44l-2 28H30z" fill={lighten(color, 38)} />
                        <path d="M30 34h40L50 96z" fill={shade(color, 12)} />
                        <path d="M4 34h26l20 62z" fill={shade(color, 34)} />
                      </svg>
                      <span className="absolute inset-0 grid place-items-center pb-1 text-white [filter:drop-shadow(0_1px_2px_#000)]">
                        <Skill name={skill} className="h-7 w-7" />
                      </span>
                    </span>
                    <span className="mt-2 block truncate">{skill}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Opened chests</h2>
            <div className="grid gap-x-10 gap-y-16 md:grid-cols-2">
              {view.projects.map((project) => (
                <article key={project.id} id={`project-${project.id}`} className="flex scroll-mt-10 flex-col">
                  <div aria-hidden className="mx-3 h-16 rounded-t-[2.5rem] border-x-[14px] border-t-[14px] border-[#ffcf4a] bg-[#a5612f]" />
                  <div aria-hidden className="h-4 bg-[#3a1d0e]" />
                  <div className="flex-1 rounded-b-xl border-[14px] border-[#8a4c23] bg-surface shadow-2xl">
                    <div className="relative border-b-[10px] border-[#ffcf4a]">
                      <ProjectImage project={project} />
                      <span aria-hidden className="absolute -bottom-7 left-1/2 grid h-12 w-11 -translate-x-1/2 place-items-center rounded-md border-4 border-[#c8951d] bg-[#ffe08a]">
                        <span className="h-4 w-2 rounded-full bg-[#5a3413]" />
                      </span>
                    </div>
                    <div className="p-6 pt-9">
                      <ProjectText project={project} className="text-4xl font-bold leading-none" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <Chest open className="mx-auto mt-14 w-40" />
          </section>
        )
      }}
    />
  );
}

/* ---------------------------------- Garden --------------------------------- */

export function GardenTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl leading-tight md:text-6xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-bl-[4rem] rounded-br-xl rounded-tl-xl rounded-tr-[4rem] bg-surface p-8 ring-1 ring-border md:p-10">{children}</div>
    </section>
  );

  return (
    <Page
      view={view}
      font={garden}
      hero={
        <header className="relative h-[96svh] min-h-[620px] overflow-hidden bg-[#10133f] text-white">
          <GardenGame skills={view.skills} />
          <div className="pointer-events-none absolute inset-x-4 top-14 md:left-12 md:right-auto md:top-20 md:max-w-[60%]">
            <Portrait view={view} className="mb-5 h-20 w-20 rounded-full border-4 border-white/90 md:h-28 md:w-28" />
            <h1 className="font-heading text-5xl leading-[0.98] [overflow-wrap:anywhere] md:text-8xl">
              <Name>{view.name}</Name>
            </h1>
            {view.headline ? <p className="mt-4 max-w-lg text-lg font-medium md:text-xl">{view.headline}</p> : null}
            <Availability view={view} />
          </div>
          <div className="absolute right-4 top-4 text-foreground md:right-10">
            <ThemeToggle />
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Seed packets</h2>
            <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4">
              {view.skills.map((skill, index) => {
                const color = tones[index % 3];
                return (
                  <li key={skill} className="min-w-0 overflow-hidden rounded-md bg-[#fdf4df] text-center text-xs font-bold text-[#2f2417] shadow-lg transition-transform hover:-rotate-3">
                    <span className="grid aspect-[5/6] place-items-center text-white" style={{ background: shade(color, 22), clipPath: "polygon(0 0,100% 0,100% 88%,50% 100%,0 88%)" }}>
                      <Skill name={skill} className="h-9 w-9" />
                    </span>
                    <span className="block truncate px-1.5 pb-2.5 pt-1">{skill}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>In the greenhouse</h2>
            <div className="grid gap-x-12 gap-y-20 md:grid-cols-2">
              {view.projects.map((project, index) => (
                <article key={project.id} id={`project-${project.id}`} className="scroll-mt-10">
                  {/* Glass bell on a wooden base */}
                  <div className="relative mx-auto max-w-[400px]">
                    <span aria-hidden className="mx-auto block h-6 w-6 rounded-full border-2 border-white/70 bg-white/30" />
                    <div className="relative overflow-hidden rounded-b-md rounded-t-full border-4 border-foreground/40">
                      <ProjectImage project={project} className="aspect-[5/6]" />
                      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(105deg,transparent_8%,rgba(255,255,255,.45)_14%,rgba(255,255,255,.1)_22%,transparent_26%)]" />
                      <svg aria-hidden viewBox="0 0 400 90" className="absolute inset-x-0 bottom-0 w-full">
                        <path d="M0 90V62c60-24 120-6 200-14s140-26 200 6v36z" fill="#1f5a4a" />
                        {[34, 92, 168, 250, 318, 372].map((x, leaf) => (
                          <path key={x} d={`M${x} 88c-24-20-18-52 0-70 18 18 24 50 0 70z`} fill={leaf % 2 ? "#3da676" : "#54c08a"} transform={`rotate(${(leaf % 3) * 18 - 18} ${x} 88)`} />
                        ))}
                      </svg>
                    </div>
                    <span aria-hidden className="mx-auto -mt-1 block h-7 w-[108%] -translate-x-[3.7%] rounded-md bg-[#7a4c2c]" />
                    <span aria-hidden className="mx-auto block h-4 w-[90%] rounded-b-xl" style={{ background: shade(tones[index % 3], 30) }} />
                  </div>
                  <div className="mt-7">
                    <ProjectText project={project} className="text-3xl md:text-4xl" />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )
      }}
    />
  );
}

/* ----------------------------------- Bugs ---------------------------------- */

export function BugsTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl uppercase leading-none md:text-6xl";
  const box = "border-4 border-foreground bg-surface";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className={cn(box, "p-7 shadow-[8px_8px_0_hsl(var(--accent-3))] md:p-9")}>{children}</div>
    </section>
  );

  return (
    <Page
      view={view}
      font={lab}
      hero={
        <header className="relative overflow-hidden border-b-4 border-foreground" style={{ background: mix(C1, 34, BG) }}>
          {/* Oversized bugs crawl in from the edges */}
          <Bug className="float-slow absolute -left-16 -top-20 w-72 rotate-[130deg] opacity-90 md:w-[26rem]" />
          <Bug className="float-slower absolute -bottom-20 left-[36%] hidden w-64 rotate-12 opacity-90 lg:block" />
          <div className="absolute right-4 top-4 z-10 md:right-8">
            <ThemeToggle />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-24 md:px-8 lg:min-h-[94vh] lg:grid-cols-[1.1fr_1fr]">
            <div className="min-w-0">
              <Portrait view={view} className="mb-6 h-28 w-28 border-4 border-foreground md:h-36 md:w-36" />
              <h1 className={cn(box, "w-fit max-w-full px-5 py-4 font-heading text-5xl uppercase leading-[0.92] [overflow-wrap:anywhere] md:text-8xl")}>
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-4 w-fit bg-primary px-4 py-2 text-lg font-semibold text-primary-foreground">{view.headline}</p> : null}
              {view.settings.availability ? (
                <div className={cn(box, "mt-4 w-fit px-4 pb-1")}>
                  <Availability view={view} />
                </div>
              ) : null}
            </div>
            <div className="min-w-0 pb-3 pr-3">
              <BugGame />
            </div>
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Toolbelt</h2>
            <ul className="flex flex-wrap gap-3">
              {view.skills.map((skill, index) => (
                <li key={skill} className="flex items-center gap-2.5 border-4 border-foreground px-4 py-2.5 font-bold" style={{ background: mix(tones[index % 3], 40, BG) }}>
                  <Skill name={skill} className="h-5 w-5" />
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Shipped, bug free</h2>
            <div className="grid gap-10 md:grid-cols-2">
              {view.projects.map((project, index) => (
                <article key={project.id} id={`project-${project.id}`} className={cn(box, "relative scroll-mt-10")} style={{ boxShadow: `10px 10px 0 ${tones[index % 3]}` }}>
                  <div aria-hidden className="flex items-center gap-2 border-b-4 border-foreground px-4 py-3" style={{ background: tones[index % 3] }}>
                    {[0, 1, 2].map((dot) => (
                      <span key={dot} className="h-3.5 w-3.5 rounded-full border-2 border-black bg-white" />
                    ))}
                  </div>
                  <div className="relative border-b-4 border-foreground">
                    <ProjectImage project={project} />
                    <Bug className={cn("absolute -bottom-7 w-14", index % 2 ? "left-6 -rotate-45" : "right-6 rotate-45")} />
                  </div>
                  <div className="p-6">
                    <ProjectText project={project} className="text-3xl uppercase" />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )
      }}
    />
  );
}
