import { Bangers, Fredoka, Jersey_10, Russo_One, Special_Elite } from "next/font/google";
import type { CSSProperties } from "react";

import { BG, C1, C2, C3, mix, shade } from "@/components/portfolio/art/colors";
import { Anglerfish, Jellyfish, Octopus, School, Seahorse, SeaBed, SeaSurface, Submarine } from "@/components/portfolio/art/sea";
import { Name, Page, Portrait, Skill, span, Tech } from "@/components/portfolio/game-templates";
import { CaseBoard, type Clue } from "@/components/portfolio/games/case-board";
import { MatchGame } from "@/components/portfolio/games/match-game";
import { RacerGame } from "@/components/portfolio/games/racer-game";
import { RosterSelect } from "@/components/portfolio/games/roster-select";
import { CreatureHunt, DiveGauge } from "@/components/portfolio/games/sea-life";
import { VillageGame } from "@/components/portfolio/games/village-game";
import { Availability, ProjectLinks, textBlocks, type Wrap } from "@/components/portfolio/modern-templates";
import { ProjectImage, Stars, type TemplateProps } from "@/components/portfolio/sections";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { ProjectView } from "@/lib/portfolio-view";
import { cn } from "@/lib/utils";

/* Not preloaded: each file is fetched only on pages that use the font. */
const pixel = Jersey_10({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const speed = Russo_One({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const round = Fredoka({ subsets: ["latin"], preload: false, variable: "--font-display" });
const comic = Bangers({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const typed = Special_Elite({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });

const tones = [C1, C2, C3];

function ProjectText({ project, className }: { project: ProjectView; className?: string }) {
  return (
    <>
      <h3 className={cn("flex flex-wrap items-center gap-3 font-heading", className)}>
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

/* --------------------------------- Village --------------------------------- */

export function VillageTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-5xl leading-none md:text-7xl";
  const frame = "border-4 border-foreground bg-surface shadow-[inset_0_0_0_4px_hsl(var(--primary)/0.55)]";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className={cn(frame, "p-7 md:p-9 [&_button]:rounded-none [&_input]:rounded-none [&_textarea]:rounded-none")}>{children}</div>
    </section>
  );

  return (
    <Page
      view={view}
      font={pixel}
      hero={
        <header className="relative h-[92svh] min-h-[600px] overflow-hidden border-b-8 border-foreground">
          <VillageGame houses={view.projects.map(({ id, title, description }) => ({ id, title, description }))} />
          <div className="pointer-events-none absolute left-3 top-3 flex max-w-[calc(100%-5rem)] items-center gap-4 border-4 border-foreground bg-background p-3 md:left-10 md:top-8 md:p-4">
            <Portrait view={view} className="h-16 w-16 shrink-0 border-4 border-foreground md:h-24 md:w-24" />
            <div className="min-w-0">
              <h1 className="font-heading text-4xl leading-[0.85] [overflow-wrap:anywhere] md:text-7xl">
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-2 text-sm font-medium md:text-lg">{view.headline}</p> : null}
              <Availability view={view} />
            </div>
          </div>
          <div className="absolute right-3 top-3 md:right-10 md:top-8">
            <ThemeToggle />
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Backpack</h2>
            <ul className={cn(frame, "grid grid-cols-3 gap-2 p-5 sm:grid-cols-4")}>
              {view.skills.map((skill, index) => (
                <li key={skill} className="flex min-w-0 flex-col items-center gap-2 p-3 text-center text-xs" style={{ background: mix(tones[index % 3], 30, BG) }}>
                  <Skill name={skill} />
                  <span className="w-full truncate">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Houses</h2>
            <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
              {view.projects.map((project, index) => {
                const color = tones[index % 3];
                return (
                  <article key={project.id} id={`project-${project.id}`} className="flex scroll-mt-10 flex-col">
                    {/* Stepped roof */}
                    <div aria-hidden className="flex flex-col items-center">
                      {[62, 76, 90, 104].map((width, row) => (
                        <span key={width} className="block h-5" style={{ width: `${width}%`, background: row % 2 ? shade(color, 18) : color }} />
                      ))}
                    </div>
                    <div className="flex-1 border-4 border-t-0 border-foreground bg-surface p-5 md:p-6">
                      <ProjectImage project={project} className="mb-5 border-4 border-foreground" />
                      <ProjectText project={project} className="text-4xl leading-none" />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )
      }}
    />
  );
}

/* ---------------------------------- Racer ---------------------------------- */

export function RacerTemplate({ view }: TemplateProps) {
  const heading = "mb-6 -skew-x-6 font-heading text-4xl uppercase md:text-6xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-br-[3rem] rounded-tl-[3rem] bg-surface p-7 ring-1 ring-border md:p-10">{children}</div>
    </section>
  );

  return (
    <Page
      view={view}
      font={speed}
      hero={
        <header className="relative h-[92svh] min-h-[600px] overflow-hidden bg-[#0d0a24] text-white">
          <RacerGame skills={view.skills} signs={view.projects.slice(0, 6).map((project) => project.title)} />
          <div className="pointer-events-none absolute left-4 right-4 top-20 flex items-start gap-5 md:left-10">
            <Portrait view={view} className="hidden h-24 w-24 shrink-0 -skew-x-6 border-4 border-white sm:grid" />
            <div className="min-w-0">
              <h1 className="-skew-x-6 font-heading text-4xl uppercase leading-[0.95] [overflow-wrap:anywhere] [text-shadow:0_4px_0_rgba(0,0,0,.45)] md:text-7xl">
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-3 w-fit bg-black/65 px-3 py-1 font-medium md:text-lg">{view.headline}</p> : null}
              {view.settings.availability ? (
                <div className="mt-2 w-fit bg-black/65 px-3 py-1">
                  <Availability view={view} />
                </div>
              ) : null}
            </div>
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
            <h2 className={heading}>Under the hood</h2>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {view.skills.map((skill, index) => (
                <li key={skill} className="flex min-w-0 -skew-x-12 items-center gap-3 bg-surface py-3 pl-4 pr-3 font-medium" style={{ borderLeft: `8px solid ${tones[index % 3]}` }}>
                  <Skill name={skill} className="h-6 w-6 shrink-0 skew-x-12" />
                  <span className="truncate">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Projects</h2>
            {/* Road signs along a highway */}
            <div className="relative">
              <div aria-hidden className="absolute inset-y-0 left-1/2 hidden w-24 -translate-x-1/2 bg-[#322e45] md:block">
                <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-[repeating-linear-gradient(0deg,#f4f1ff_0_36px,transparent_36px_72px)]" />
                <span className="absolute inset-y-0 left-1 w-1 bg-primary" />
                <span className="absolute inset-y-0 right-1 w-1 bg-primary" />
              </div>
              <div className="space-y-12 md:space-y-0">
                {view.projects.map((project, index) => (
                  <article
                    key={project.id}
                    id={`project-${project.id}`}
                    className={cn(
                      "relative scroll-mt-10 overflow-hidden rounded-3xl border-[6px] bg-surface md:w-[43%]",
                      index % 2 && "md:ml-auto",
                      index > 0 && "md:-mt-20 lg:-mt-40"
                    )}
                    style={{ borderColor: tones[index % 3] }}
                  >
                    <ProjectImage project={project} />
                    <div className="p-6">
                      <ProjectText project={project} className="text-2xl md:text-3xl" />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )
      }}
    />
  );
}

/* ----------------------------------- Reef ---------------------------------- */

export function ReefTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl font-semibold md:text-5xl";
  // The sea sets its own background, so the page always uses light text on deep blue.
  const water = {
    "--background": "208 82% 11%",
    "--foreground": "200 60% 97%",
    "--surface": "207 72% 17%",
    "--muted": "203 45% 78%",
    "--border": "204 48% 34%",
    "--input": "204 48% 34%"
  } as CSSProperties;
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={cn(span(id), "relative z-10")}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-[2.5rem] bg-surface/90 p-7 ring-2 ring-white/15 md:p-9">{children}</div>
    </section>
  );
  const creatures = [
    { name: "Seahorse", top: "17%", side: "1%", size: 62, art: <Seahorse /> },
    { name: "Jellyfish", top: "38%", side: "-1%", size: 84, art: <Jellyfish /> },
    { name: "Octopus", top: "57%", side: "0.5%", size: 108, art: <Octopus /> },
    { name: "Anglerfish", top: "80%", side: "-0.5%", size: 128, art: <Anglerfish /> }
  ];

  return (
    <div
      className="relative overflow-hidden text-foreground"
      style={{ ...water, background: "linear-gradient(#a6e3f7 0, #0b5c97 58rem, #07386b 45%, #041a33 80%, #020d1d)" }}
    >
      <DiveGauge />
      <School className="pointer-events-none absolute inset-x-0 top-[62rem] h-[60rem]" />
      <Page
        view={view}
        font={round}
        className="pb-44"
        hero={
          <header className="relative min-h-[100svh] overflow-hidden">
            <SeaSurface />
            <School className="absolute inset-x-0 top-[34%] h-[22%]" />
            <div className="absolute right-4 top-4 z-10 md:right-8">
              <ThemeToggle />
            </div>
            <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col items-center justify-end px-4 pb-[10vh] pt-64 text-center md:px-8">
              <Submarine className="float-slow mb-6 w-40 md:w-60" />
              <h1 className="font-heading text-5xl font-semibold leading-none [overflow-wrap:anywhere] [text-shadow:0_4px_24px_rgba(0,30,70,.5)] md:text-8xl">
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-5 text-lg font-medium md:text-2xl">{view.headline}</p> : null}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
                <Portrait view={view} className="h-14 w-14 rounded-full border-4 border-white" />
                <Availability view={view} />
              </div>
              <p className="mt-6 rounded-full bg-[#041a33]/70 px-5 py-2 text-sm">Scroll to dive. {creatures.length} creatures are hiding on the way down.</p>
            </div>
          </header>
        }
        blocks={{
          ...textBlocks(view, wrap),
          skills: view.skills.length > 0 && (
            <section id="skills" className={cn(span("skills"), "relative z-10")}>
              <h2 className={heading}>Skills</h2>
              <ul className="flex flex-wrap gap-4">
                {view.skills.map((skill, index) => (
                  <li
                    key={skill}
                    className={cn("flex h-28 w-28 flex-col items-center justify-center gap-1.5 rounded-full border-2 border-white/50 p-2 text-center text-xs font-medium", index % 2 ? "float-slow" : "float-slower")}
                    style={{ background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,.65), rgba(255,255,255,.12) 32%, rgba(120,210,255,.2))` }}
                  >
                    <Skill name={skill} />
                    <span className="w-full truncate">{skill}</span>
                  </li>
                ))}
              </ul>
            </section>
          ),
          projects: view.projects.length > 0 && (
            <section id="projects" className={cn(span("projects"), "relative z-10")}>
              <h2 className={cn(heading, "text-center")}>Through the porthole</h2>
              <div className="space-y-16">
                {view.projects.map((project, index) => (
                  <article key={project.id} id={`project-${project.id}`} className="grid scroll-mt-10 items-center gap-8 md:grid-cols-[1fr_1.25fr]">
                    <div
                      className={cn("relative mx-auto aspect-square w-full max-w-[340px] rounded-full p-6 shadow-2xl", index % 2 && "md:order-2")}
                      style={{ background: "conic-gradient(#c98f3c, #ffe2a0, #a96f24, #ffd98a, #8d5a1c, #c98f3c)" }}
                    >
                      {Array.from({ length: 8 }, (_, bolt) => (
                        <span key={bolt} aria-hidden className="absolute inset-0" style={{ transform: `rotate(${bolt * 45}deg)` }}>
                          <span className="absolute left-1/2 top-1.5 h-3 w-3 -translate-x-1/2 rounded-full bg-[#6f4514]" />
                        </span>
                      ))}
                      <div className="relative h-full overflow-hidden rounded-full border-8 border-[#5d3a10]">
                        <ProjectImage project={project} className="aspect-auto h-full" />
                        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,.55),transparent_35%)]" />
                      </div>
                    </div>
                    <div className="rounded-[2.5rem] bg-surface/90 p-7 ring-2 ring-white/15">
                      <ProjectText project={project} className="text-3xl font-semibold" />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )
        }}
      />
      {/* After the page, which would otherwise swallow the clicks. */}
      <CreatureHunt creatures={creatures} />
      <SeaBed className="pointer-events-none absolute inset-x-0 bottom-0 h-64 w-full" />
    </div>
  );
}

/* ---------------------------------- Match ---------------------------------- */

export function MatchTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl font-bold md:text-6xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-[2rem] border-4 border-foreground bg-surface p-7 md:p-9">{children}</div>
    </section>
  );
  const names = [...new Set([...view.skills, "Code", "Design", "Build", "Ship", "Test", "Learn"])].slice(0, 6);

  return (
    <Page
      view={view}
      font={round}
      hero={
        <header className="relative overflow-hidden" style={{ background: mix(C1, 26, BG) }}>
          {/* Loose toy shapes */}
          <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
            <circle cx="60" cy="850" r="230" fill={mix(C1, 52, BG)} />
            <circle cx="1330" cy="60" r="250" fill={mix(C3, 70, BG)} />
            <path d="M520-60l210 40-70 190z" fill={C2} className="hidden lg:block" />
            <path d="M620 900c0-120 90-190 190-190s190 70 190 190z" fill={mix(C3, 85, BG)} />
            <g className="float-slow hidden lg:block">
              <path d="M690 130h70v-26a26 26 0 0 1 52 0v26h70v70h26a26 26 0 0 1 0 52h-26v70H690v-70h-26a26 26 0 0 1 0-52h26z" fill={C2} transform="rotate(14 780 200) translate(-90 130) scale(.8)" />
            </g>
          </svg>
          <div className="absolute right-4 top-4 z-10 md:right-8">
            <ThemeToggle />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 md:px-8 lg:min-h-[94vh] lg:grid-cols-2">
            <div className="min-w-0">
              <Portrait view={view} className="mb-6 h-28 w-28 rotate-[-6deg] rounded-[2rem] border-4 border-foreground" />
              <h1 className="font-heading text-6xl font-bold leading-[0.92] [overflow-wrap:anywhere] md:text-8xl">
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-5 max-w-lg text-xl font-medium">{view.headline}</p> : null}
              <div className="mt-3">
                <Availability view={view} />
              </div>
            </div>
            <div className="mx-auto w-full max-w-[560px] rounded-[2.5rem] border-4 border-foreground bg-background p-4 shadow-[0_14px_0_hsl(var(--foreground))] sm:p-7">
              <p className="mb-4 font-heading text-2xl font-semibold">Find the matching skills</p>
              <MatchGame faces={names.map((name) => ({ name, icon: <Skill name={name} className="sm:h-10 sm:w-10" /> }))} />
            </div>
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Skills</h2>
            <ul className="flex flex-wrap gap-3">
              {view.skills.map((skill, index) => (
                <li
                  key={skill}
                  className="flex items-center gap-2.5 rounded-full border-4 border-foreground px-5 py-2.5 font-semibold"
                  style={{ background: mix(tones[index % 3], 45, BG), rotate: `${[-3, 2, -1, 3][index % 4]}deg` }}
                >
                  <Skill name={skill} className="h-5 w-5" />
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Projects</h2>
            <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
              {view.projects.map((project, index) => (
                /* Building brick with studs */
                <article key={project.id} id={`project-${project.id}`} className="flex scroll-mt-10 flex-col transition-transform duration-300 hover:-translate-y-2">
                  <div aria-hidden className="flex justify-around px-8">
                    {[0, 1, 2, 3].map((stud) => (
                      <span key={stud} className="h-5 w-[15%] rounded-t-lg" style={{ background: `linear-gradient(90deg, ${tones[index % 3]}, ${shade(tones[index % 3], 26)})` }} />
                    ))}
                  </div>
                  <div className="flex-1 rounded-2xl p-4" style={{ background: tones[index % 3], borderBottom: `14px solid ${shade(tones[index % 3], 30)}` }}>
                    <div className="h-full overflow-hidden rounded-xl bg-background">
                      <ProjectImage project={project} />
                      <div className="p-6">
                        <ProjectText project={project} className="text-3xl font-bold" />
                      </div>
                    </div>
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

/* ---------------------------------- Roster --------------------------------- */

export function RosterTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-5xl tracking-wide md:text-7xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="border-l-8 border-primary bg-surface p-7 md:p-9">{children}</div>
    </section>
  );
  const dots = (color: string) => ({ backgroundImage: `radial-gradient(${color} 28%, transparent 30%)`, backgroundSize: "16px 16px" });

  return (
    <Page
      view={view}
      font={comic}
      hero={
        <header className="relative overflow-hidden" style={{ background: mix(C3, 60, BG) }}>
          <div aria-hidden className="absolute inset-0 opacity-30" style={dots("black")} />
          <div aria-hidden className="absolute inset-y-0 right-0 w-full [clip-path:polygon(46%_0,100%_0,100%_100%,30%_100%)] max-lg:[clip-path:polygon(0_52%,100%_38%,100%_100%,0_100%)]" style={{ background: C1 }}>
            <div className="absolute inset-0 opacity-25" style={dots("white")} />
            {/* Speed lines */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              {Array.from({ length: 26 }, (_, index) => {
                const angle = (index / 26) * Math.PI * 2;
                const [x, y] = [68 + Math.cos(angle) * 110, 52 + Math.sin(angle) * 110].map(Math.round);
                return <path key={index} d={`M68 52L${x} ${y}L${x + 5} ${y + 5}z`} fill="white" opacity="0.22" />;
              })}
            </svg>
          </div>
          <div className="absolute right-4 top-4 z-10 md:right-8">
            <ThemeToggle />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-20 md:px-8 lg:min-h-[94vh] lg:grid-cols-[1.1fr_1fr]">
            <div className="min-w-0">
              <h1 className="font-heading text-7xl leading-[0.9] tracking-wide [overflow-wrap:anywhere] [text-shadow:5px_5px_0_hsl(var(--background))] md:text-[8.5rem]">
                <Name>{view.name}</Name>
              </h1>
              {view.headline ? <p className="mt-6 w-fit -skew-x-6 bg-background px-5 py-2.5 text-lg font-semibold md:text-xl">{view.headline}</p> : null}
              {view.settings.availability ? (
                <div className="mt-3 w-fit -skew-x-6 bg-background px-5 py-2">
                  <Availability view={view} />
                </div>
              ) : null}
            </div>
            <div className="mx-auto w-full max-w-[400px] -skew-x-6 border-8 border-background bg-background shadow-[14px_14px_0_rgba(0,0,0,.45)] lg:max-w-[430px]">
              <div className="overflow-hidden">
                <Portrait view={view} className="aspect-square h-auto w-full scale-[1.13] skew-x-6 text-9xl" />
              </div>
              <p className="bg-background px-4 pt-3 font-heading text-4xl tracking-wide">Player one</p>
            </div>
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Moves</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {view.skills.map((skill, index) => (
                <li key={skill} className="flex min-w-0 -skew-x-6 items-center gap-3 border-b-4 bg-surface p-3 font-semibold" style={{ borderColor: tones[index % 3] }}>
                  <Skill name={skill} className="h-7 w-7 shrink-0" />
                  <span className="truncate text-sm">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className="sr-only">Projects</h2>
            <RosterSelect
              entries={view.projects.map((project) => ({
                id: project.id,
                title: project.title,
                art: <ProjectImage project={project} />,
                detail: (
                  <div className="mt-5">
                    <ProjectText project={project} className="text-5xl tracking-wide md:text-6xl" />
                  </div>
                )
              }))}
            />
          </section>
        )
      }}
    />
  );
}

/* -------------------------------- Detective -------------------------------- */

const paper = "bg-[#fbf4e2] text-[#2a2119]";

export function DetectiveTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl md:text-5xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="relative bg-surface p-7 shadow-xl ring-1 ring-border md:p-9">
        <span aria-hidden className="absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 -rotate-2 bg-primary/40" />
        {children}
      </div>
    </section>
  );

  const places = [[13, 13, -6], [87, 12, 5], [15, 54, 5], [84, 53, -5]];
  const clues: Clue[] = [
    {
      id: "me",
      x: 50,
      y: 9,
      turn: 0,
      className: "w-[clamp(120px,15vw,200px)]",
      node: (
        <div className="bg-white p-2.5 pb-3 shadow-[0_14px_26px_rgba(0,0,0,.4)]">
          <Portrait view={view} className="aspect-square h-auto w-full" />
        </div>
      )
    },
    ...view.projects.slice(0, 4).map((project, index) => ({
      id: project.id,
      x: places[index][0],
      y: places[index][1],
      turn: places[index][2],
      className: "w-[clamp(110px,20vw,270px)]",
      wideOnly: index > 1,
      node: (
        <div className="bg-white p-2.5 shadow-[0_14px_26px_rgba(0,0,0,.4)]">
          <ProjectImage project={project} className="pointer-events-none aspect-[4/3]" />
          <p className="truncate pt-2 text-center font-heading text-sm text-[#2a2119] md:text-lg">{project.title}</p>
        </div>
      )
    })),
    ...view.skills.slice(0, 3).map((skill, index) => ({
      id: `skill-${skill}`,
      x: [31, 69, 50][index],
      y: [79, 80, 82][index],
      turn: [-7, 6, -2][index],
      className: "w-28",
      wideOnly: true,
      node: (
        <div className="grid aspect-square place-items-center content-center gap-2 p-2 text-center text-sm font-semibold text-[#2a2119] shadow-[0_10px_18px_rgba(0,0,0,.35)]" style={{ background: ["#ffe26b", "#ffb3c7", "#a8e6cf"][index] }}>
          <Skill name={skill} />
          <span className="w-full truncate">{skill}</span>
        </div>
      )
    }))
  ];

  return (
    <Page
      view={view}
      font={typed}
      hero={
        <header
          className="relative h-[96svh] min-h-[640px] overflow-hidden border-[14px] border-[#5b3a22] shadow-[inset_0_0_60px_rgba(0,0,0,.55)] md:border-[20px]"
          style={{
            backgroundColor: "#c08e58",
            backgroundImage:
              "radial-gradient(#a87643 1.2px, transparent 1.6px), radial-gradient(#d9ab74 1.2px, transparent 1.6px), radial-gradient(#8f6135 1px, transparent 1.4px)",
            backgroundSize: "11px 13px, 17px 15px, 23px 19px",
            backgroundPosition: "0 0, 5px 7px, 9px 3px"
          }}
        >
          <CaseBoard clues={clues} />
          <div className={cn("pointer-events-none absolute left-1/2 top-[41%] z-[4] w-[min(88%,30rem)] -translate-x-1/2 -rotate-1 px-6 py-6 text-center shadow-[0_16px_30px_rgba(0,0,0,.4)]", paper)}>
            <h1 className="font-heading text-4xl leading-none [overflow-wrap:anywhere] md:text-6xl">
              <Name>{view.name}</Name>
            </h1>
            {view.headline ? <p className="mt-3 font-medium">{view.headline}</p> : null}
            <Availability view={view} />
          </div>
          <div className="absolute right-3 top-3 z-[5]">
            <ThemeToggle />
          </div>
        </header>
      }
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Fingerprints</h2>
            <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4">
              {view.skills.map((skill, index) => (
                <li
                  key={skill}
                  className="flex aspect-square min-w-0 flex-col items-center justify-center gap-2 p-2 text-center text-xs font-semibold text-[#2a2119] shadow-lg"
                  style={{ background: ["#ffe26b", "#ffb3c7", "#a8e6cf", "#b5dcff"][index % 4], rotate: `${[-3, 2, -2, 3, 1][index % 5]}deg` }}
                >
                  <Skill name={skill} />
                  <span className="w-full truncate">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={cn(heading, "mb-14 md:mb-16")}>Case files</h2>
            <div className="grid gap-x-10 gap-y-16 md:grid-cols-2">
              {view.projects.map((project, index) => (
                <article key={project.id} id={`project-${project.id}`} className="relative scroll-mt-14">
                  {/* Manila folder */}
                  <span className="absolute -top-9 left-0 max-w-[70%] truncate rounded-t-xl bg-[#d9b06c] px-5 pb-3 pt-2 font-heading text-[#2a2119]">File {index + 1}</span>
                  <div className="relative h-full rounded-b-lg rounded-tr-lg bg-[#e6c386] p-4 shadow-xl">
                    <div className={cn("h-full p-5 [&_*]:border-[#2a2119]/30", paper)} style={{ "--foreground": "28 24% 13%", "--muted": "28 14% 34%" } as CSSProperties}>
                      <div className="relative mb-6 rotate-[-2deg] bg-white p-2 shadow-lg">
                        <ProjectImage project={project} />
                        <svg aria-hidden viewBox="0 0 24 60" className="absolute -top-6 left-6 h-16">
                          <path d="M6 44V14a6 6 0 0 1 12 0v32a4 4 0 0 1-8 0V18" fill="none" stroke="#7d8694" strokeWidth="3" strokeLinecap="round" />
                        </svg>
                      </div>
                      <ProjectText project={project} className="text-3xl" />
                    </div>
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
