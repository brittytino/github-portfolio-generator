import { Bungee, Fredoka, Jersey_10, Syne, Unbounded } from "next/font/google";
import { createElement, type CSSProperties, type ReactNode } from "react";

import { BG, C1, C2, C3, mix, shade } from "@/components/portfolio/art/colors";
import { ProjectArt } from "@/components/portfolio/art/project-art";
import { Astronaut, CityScene, Clouds, Planet, Shapes, Stars as StarField, Synthwave } from "@/components/portfolio/art/scenes";
import { BrickGame } from "@/components/portfolio/games/brick-game";
import { ExplorerHud } from "@/components/portfolio/games/explorer-hud";
import { HoloCard } from "@/components/portfolio/games/holo-card";
import { RunnerGame } from "@/components/portfolio/games/runner-game";
import { Availability, ProjectLinks, textBlocks, type Blocks, type Wrap } from "@/components/portfolio/modern-templates";
import { Avatar, Flow, ProjectImage, Stars, type TemplateProps } from "@/components/portfolio/sections";
import { getTechIcon } from "@/components/portfolio/tech-pill";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { PortfolioView, ProjectView } from "@/lib/portfolio-view";
import { cn } from "@/lib/utils";

/* Not preloaded: each file is fetched only on pages that use the font. */
const pixel = Jersey_10({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const marquee = Bungee({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-display" });
const space = Unbounded({ subsets: ["latin"], preload: false, variable: "--font-display" });
const round = Fredoka({ subsets: ["latin"], preload: false, variable: "--font-display" });
const wide = Syne({ subsets: ["latin"], preload: false, variable: "--font-display" });

/* ---------------------------------- Shared --------------------------------- */

const halves = new Set(["about", "skills", "education", "certifications", "testimonials", "resume"]);

export function Page({
  view,
  font,
  className,
  hero,
  blocks,
  hud = true
}: {
  view: PortfolioView;
  font: { variable: string };
  className?: string;
  hero: ReactNode;
  blocks: Blocks;
  hud?: boolean;
}) {
  const custom = view.settings.font !== "default";
  const sections = view.settings.order.filter((key) => blocks[key]);
  return (
    <div
      className={cn("relative z-10", font.variable, className)}
      style={custom ? undefined : ({ "--font-inter-tight": "var(--font-display)" } as CSSProperties)}
    >
      {hero}
      <div className="mx-auto grid max-w-6xl grid-flow-row-dense grid-cols-1 gap-x-8 gap-y-16 px-4 py-20 md:px-8 lg:grid-cols-2">
        <Flow view={view} blocks={blocks} />
      </div>
      {hud && sections.length > 0 ? <ExplorerHud sections={sections} /> : null}
    </div>
  );
}

export const span = (id: string) => cn("min-w-0 scroll-mt-10", !halves.has(id) && "lg:col-span-2");

export function Portrait({ view, className }: { view: PortfolioView; className?: string }) {
  return view.avatarUrl ? (
    <Avatar view={view} className={className} />
  ) : (
    <span aria-hidden className={cn("grid place-items-center bg-primary font-heading text-4xl font-bold text-primary-foreground", className)}>
      {view.name.charAt(0).toUpperCase()}
    </span>
  );
}

export function Skill({ name, className }: { name: string; className?: string }) {
  const icon = getTechIcon(name);
  return icon ? (
    createElement(icon, { className: cn("h-8 w-8", className), "aria-hidden": true })
  ) : (
    <span aria-hidden className="font-heading text-xl font-bold leading-8">
      {name.slice(0, 2)}
    </span>
  );
}

export function Tech({ project }: { project: ProjectView }) {
  return project.tech.length > 0 ? (
    <ul className="mt-4 flex flex-wrap gap-2 text-sm">
      {project.tech.slice(0, 6).map((tech) => (
        <li key={tech} className="inline-flex items-center gap-1.5 rounded-[inherit] bg-foreground/10 px-2.5 py-1">
          {getTechIcon(tech) ? createElement(getTechIcon(tech)!, { className: "h-3.5 w-3.5", "aria-hidden": true }) : null}
          {tech}
        </li>
      ))}
    </ul>
  ) : null;
}

/** Display fonts are wide, so a long word shrinks the name instead of breaking in the middle. */
export function Name({ children }: { children: string }) {
  const longest = Math.max(...children.split(/[\s-]+/).map((word) => word.length));
  return <span className="block" style={{ fontSize: `${Math.max(0.36, Math.min(1, 9 / longest)).toFixed(2)}em` }}>{children}</span>;
}

/* ----------------------------------- Quest --------------------------------- */

const pixelBox =
  "border-4 border-foreground bg-surface shadow-[8px_8px_0_0_hsl(var(--primary))] [&_input]:rounded-none [&_textarea]:rounded-none [&_button]:rounded-none";

export function QuestTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-5xl leading-none md:text-7xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className={cn(pixelBox, "p-6 md:p-8")}>{children}</div>
    </section>
  );

  const hero = (
    <header className="relative h-[88svh] min-h-[560px] overflow-hidden border-b-8 border-foreground">
      <RunnerGame skills={view.skills} />
      <div className="pointer-events-none absolute inset-x-0 top-16 px-4 md:px-10">
        <div className="flex items-center gap-4">
          <Portrait view={view} className="h-20 w-20 shrink-0 border-4 border-foreground md:h-28 md:w-28" />
          <div className="min-w-0">
            <h1 className="font-heading text-6xl leading-[0.85] [overflow-wrap:anywhere] [text-shadow:4px_4px_0_hsl(var(--background))] md:text-8xl">
              <Name>{view.name}</Name>
            </h1>
            {view.headline ? (
              <p className="mt-3 w-fit bg-background px-3 py-1 text-base font-medium md:text-xl">{view.headline}</p>
            ) : null}
          </div>
        </div>
        {view.settings.availability ? (
          <div className="mt-4 w-fit bg-background px-3 py-1">
            <Availability view={view} />
          </div>
        ) : null}
      </div>
      <div className="absolute right-4 top-3 md:right-10">
        <ThemeToggle />
      </div>
    </header>
  );

  return (
    <Page
      view={view}
      font={pixel}
      hero={hero}
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Inventory</h2>
            <ul className={cn(pixelBox, "grid grid-cols-3 gap-3 p-4 sm:grid-cols-4")}>
              {view.skills.map((skill, index) => (
                <li
                  key={skill}
                  className="flex min-w-0 flex-col items-center gap-2 border-4 border-foreground/25 p-3 text-center transition-colors hover:border-primary"
                  style={{ background: mix([C1, C2, C3][index % 3], 22, BG) }}
                >
                  <Skill name={skill} />
                  <span className="w-full truncate text-xs">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>Levels</h2>
            <ol className="relative space-y-10 md:space-y-0">
              {view.projects.map((project, index) => (
                <li
                  key={project.id}
                  id={`project-${project.id}`}
                  className={cn("relative md:w-[56%] md:pb-10", index % 2 === 1 && "md:ml-auto")}
                >
                  {index < view.projects.length - 1 ? (
                    <svg
                      aria-hidden
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className={cn("absolute top-1/3 -z-10 hidden h-full w-[80%] md:block", index % 2 ? "right-1/2 -scale-x-100" : "left-1/2")}
                    >
                      <path d="M0 0H96V100" fill="none" stroke={C1} strokeWidth="10" strokeDasharray="12 14" vectorEffect="non-scaling-stroke" />
                    </svg>
                  ) : null}
                  <article className={cn(pixelBox, "relative")}>
                    <span className="absolute -left-3 -top-5 z-10 border-4 border-foreground bg-primary px-3 py-1 font-heading text-2xl text-primary-foreground">
                      Level {index + 1}
                    </span>
                    <ProjectImage project={project} className="border-b-4 border-foreground" />
                    <div className="p-5 md:p-6">
                      <h3 className="flex flex-wrap items-center gap-3 font-heading text-4xl leading-none">
                        {project.title}
                        <span className="font-sans">
                          <Stars count={project.stars} />
                        </span>
                      </h3>
                      <p className="mt-2 leading-relaxed">{project.description}</p>
                      <Tech project={project} />
                      <ProjectLinks project={project} />
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          </section>
        )
      }}
    />
  );
}

/* ---------------------------------- Arcade --------------------------------- */

export function ArcadeTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-3xl md:text-5xl";
  const glow = { textShadow: `0 0 28px ${mix(C1, 70, "transparent")}` };
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading} style={glow}>
        {title}
      </h2>
      <div className="rounded-3xl border-2 border-primary/60 bg-surface p-6 shadow-[0_0_40px_hsl(var(--primary)/0.18)] md:p-8">{children}</div>
    </section>
  );

  const hero = (
    <header className="relative overflow-hidden">
      <Synthwave />
      <div className="absolute right-4 top-4 z-10 md:right-8">
        <ThemeToggle />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-20 md:px-8 lg:min-h-screen lg:grid-cols-[1.1fr_1fr]">
        <div className="min-w-0">
          <Portrait view={view} className="mb-6 h-24 w-24 rounded-full border-4 border-primary" />
          <h1 className="font-heading text-5xl leading-[0.95] [overflow-wrap:anywhere] md:text-7xl" style={glow}>
            <Name>{view.name}</Name>
          </h1>
          {view.headline || view.settings.availability ? (
            <div className="mt-6 w-fit max-w-xl space-y-3 rounded-2xl bg-background/85 px-5 py-4">
              {view.headline ? <p className="text-lg font-medium md:text-xl">{view.headline}</p> : null}
              <Availability view={view} />
            </div>
          ) : null}
        </div>

        {/* Cabinet */}
        <div className="mx-auto w-full max-w-[540px]">
          <div
            className="rounded-t-[2.5rem] border-x-[10px] border-t-[10px] p-4 text-center"
            style={{ borderColor: C3, background: `linear-gradient(90deg, ${C1}, ${C2})` }}
          >
            <p className="rounded-xl bg-[#07030f] py-3 font-heading text-xl text-white sm:text-2xl">Skill Breaker</p>
          </div>
          <div className="border-x-[10px] bg-[#120a20] p-4 sm:p-6" style={{ borderColor: C3 }}>
            <BrickGame skills={view.skills} />
          </div>
          <div
            aria-hidden
            className="mx-[-10px] flex items-center justify-between px-10 py-5 sm:px-14"
            style={{ background: `linear-gradient(${C3}, ${shade(C3, 40)})`, clipPath: "polygon(4% 0, 96% 0, 100% 100%, 0 100%)" }}
          >
            <span className="relative h-16 w-16">
              <span className="absolute bottom-0 left-0 h-8 w-16 rounded-[50%] bg-black/60" />
              <span className="absolute bottom-4 left-7 h-9 w-2.5 rounded bg-zinc-300" />
              <span className="absolute left-3.5 top-0 h-9 w-9 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, white, ${C1} 45%)` }} />
            </span>
            <span className="flex gap-3">
              {[C1, C2, "#ffd23f"].map((color, index) => (
                <span key={index} className="h-11 w-11 rounded-full border-b-[6px] border-black/50" style={{ background: color }} />
              ))}
            </span>
          </div>
          <div aria-hidden className="mx-3 h-16 rounded-b-xl" style={{ background: `linear-gradient(${shade(C3, 55)}, ${shade(C3, 80)})` }} />
        </div>
      </div>
    </header>
  );

  return (
    <Page
      view={view}
      font={marquee}
      hero={hero}
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading} style={glow}>
              Skills
            </h2>
            <ul className="flex flex-wrap gap-5">
              {view.skills.map((skill, index) => (
                <li key={skill} className="w-24 text-center text-sm">
                  <span
                    className="mx-auto mb-2 grid h-20 w-20 place-items-center rounded-full border-4 border-dashed transition-transform duration-500 hover:[transform:rotateY(180deg)]"
                    style={{ borderColor: [C1, C2, C3][index % 3], background: mix([C1, C2, C3][index % 3], 28, BG) }}
                  >
                    <Skill name={skill} />
                  </span>
                  <span className="break-words">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading} style={glow}>
              Projects
            </h2>
            <div className="grid gap-10 sm:grid-cols-2">
              {view.projects.map((project, index) => {
                const color = [C1, C2, C3][index % 3];
                return (
                  /* Cartridge: ridged top, label, contacts */
                  <article
                    key={project.id}
                    id={`project-${project.id}`}
                    className="flex flex-col rounded-t-[2rem] rounded-b-lg p-4 text-white transition-transform duration-300 hover:-translate-y-2"
                    style={{ background: `linear-gradient(160deg, ${shade(color, 40)}, ${shade(color, 78)})` }}
                  >
                    <div aria-hidden className="mx-auto mb-4 h-5 w-2/3" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.45) 0 3px, transparent 3px 8px)" }} />
                    <div className="flex flex-1 flex-col overflow-hidden rounded-xl bg-background text-foreground">
                      <ProjectImage project={project} />
                      <div className="flex-1 p-5">
                        <h3 className="flex flex-wrap items-center gap-3 font-heading text-2xl">
                          {project.title}
                          <span className="font-sans">
                            <Stars count={project.stars} />
                          </span>
                        </h3>
                        <p className="mt-2 leading-relaxed text-foreground/80">{project.description}</p>
                        <Tech project={project} />
                        <ProjectLinks project={project} />
                      </div>
                    </div>
                    <div aria-hidden className="mx-auto mt-4 h-4 w-3/4" style={{ backgroundImage: "repeating-linear-gradient(90deg, #d9b44a 0 10px, transparent 10px 16px)" }} />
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

/* ---------------------------------- Cosmos --------------------------------- */

export function CosmosTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-2xl font-bold md:text-4xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-[2rem] border border-border bg-surface/85 p-6 md:p-8">{children}</div>
    </section>
  );
  const orbiting = view.projects.slice(0, 6);

  const hero = (
    <header className="relative overflow-hidden">
      <div className="absolute right-4 top-4 z-20 md:right-8">
        <ThemeToggle />
      </div>
      <div className="mx-auto grid max-w-7xl items-center gap-4 px-4 pt-20 md:px-8 lg:min-h-screen lg:grid-cols-[1fr_1.25fr] lg:pt-0">
        <div className="relative z-10 min-w-0">
          <h1 className="break-words font-heading text-4xl font-black leading-[1.05] [overflow-wrap:anywhere] sm:text-5xl xl:text-6xl"><Name>{view.name}</Name></h1>
          {view.headline ? <p className="mt-6 max-w-md text-lg text-foreground/85 md:text-xl">{view.headline}</p> : null}
          <div className="mt-5">
            <Availability view={view} />
          </div>
          {view.projects.length > 0 ? (
            <a
              href="#projects"
              className="mt-8 inline-block rounded-full bg-primary px-7 py-3.5 font-heading text-sm font-bold text-primary-foreground transition-transform hover:scale-105"
            >
              Explore the planets
            </a>
          ) : null}
          <Astronaut className="float-slow mt-8 hidden w-36 lg:block" />
        </div>

        <nav aria-label="Projects in orbit" className="solar relative mx-auto aspect-square w-full max-w-[720px]">
          <span
            aria-hidden
            className="absolute inset-[28%] rounded-full blur-3xl"
            style={{ background: `radial-gradient(circle, ${C1}, ${mix(C2, 60, "transparent")} 50%, transparent 72%)` }}
          />
          <Portrait view={view} className="absolute inset-[40%] h-[20%] w-[20%] rounded-full border-4 border-primary" />
          {orbiting.map((project, index) => {
            const inset = 32 - (index * 27) / Math.max(1, orbiting.length - 1);
            const size = 74 + ((index * 23) % 40);
            return (
              <div
                key={project.id}
                className="orbit pointer-events-none absolute rounded-full border border-foreground/25"
                style={{ inset: `${inset}%`, "--turn": `${index * 137 + 20}deg`, animationDuration: `${60 + index * 26}s` } as CSSProperties}
              >
                <span className="absolute left-1/2 top-0 block -translate-x-1/2 -translate-y-1/2">
                  <a
                    href={`#project-${project.id}`}
                    className="orbit-upright pointer-events-auto flex w-24 flex-col items-center rounded-xl text-center text-xs font-semibold md:w-28 md:text-sm"
                    style={{ animationDuration: `${60 + index * 26}s` }}
                  >
                    <span style={{ width: `clamp(48px, ${size / 7}vw, ${size}px)` }}>
                      <Planet seed={project.title} index={index} className="w-full" />
                    </span>
                    <span className="max-w-full truncate rounded-full bg-background/80 px-2">{project.title}</span>
                  </a>
                </span>
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );

  return (
    <div className="relative isolate dark:bg-black/60" style={{ backgroundImage: `radial-gradient(70% 50rem at 85% 12rem, ${mix(C3, 26, "transparent")}, transparent), radial-gradient(60% 50rem at 0 60rem, ${mix(C2, 22, "transparent")}, transparent)` }}>
      <StarField />
      <Page
        view={view}
        font={space}
        hero={hero}
        blocks={{
          ...textBlocks(view, wrap),
          skills: view.skills.length > 0 && <Constellation skills={view.skills} heading={heading} />,
          projects: view.projects.length > 0 && (
            <section id="projects" className={span("projects")}>
              <h2 className="sr-only">Projects</h2>
              <div className="space-y-20">
                {view.projects.map((project, index) => (
                  <article
                    key={project.id}
                    id={`project-${project.id}`}
                    className="grid scroll-mt-10 items-center gap-8 md:grid-cols-[1fr_1.4fr]"
                  >
                    <Planet
                      seed={project.title}
                      index={index}
                      className={cn("float-slower mx-auto w-56 md:w-full md:max-w-sm", index % 2 === 1 && "md:order-2")}
                    />
                    <div className="rounded-[2rem] border border-border bg-surface/85 p-6 md:p-8">
                      <h3 className="flex flex-wrap items-center gap-3 font-heading text-2xl font-bold md:text-3xl">
                        {project.title}
                        <Stars count={project.stars} />
                      </h3>
                      <p className="mt-3 text-lg leading-relaxed text-foreground/85">{project.description}</p>
                      {project.imageUrl ? <ProjectImage project={project} className="mt-5 rounded-2xl" /> : null}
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
    </div>
  );
}

function Constellation({ skills, heading }: { skills: string[]; heading: string }) {
  const points = skills.map((_, index) => ({
    x: (index % 3) * 100 + 50 + ((index * 17) % 23) - 11,
    y: Math.floor(index / 3) * 100 + 40 + ((index * 29) % 31) - 15
  }));
  const height = Math.ceil(skills.length / 3) * 100;
  return (
    <section id="skills" className={span("skills")}>
      <h2 className={heading}>Skills</h2>
      <div className="relative" style={{ aspectRatio: `300 / ${height}` }}>
        <svg aria-hidden viewBox={`0 0 300 ${height}`} className="absolute inset-0 h-full w-full">
          <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke={C1} strokeWidth="1" strokeDasharray="3 4" />
        </svg>
        <ul>
          {skills.map((skill, index) => (
            <li
              key={skill}
              className="absolute flex w-28 -translate-x-1/2 flex-col items-center gap-1 text-center text-sm"
              style={{ left: `${points[index].x / 3}%`, top: `calc(${(points[index].y / height) * 100}% - 28px)` }}
            >
              <span className="grid h-14 w-14 place-items-center rounded-full border border-primary bg-background shadow-[0_0_24px_hsl(var(--primary)/0.45)]">
                <Skill name={skill} className="h-6 w-6" />
              </span>
              <span className="max-w-full truncate rounded-full bg-background/80 px-2">{skill}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ----------------------------------- Deck ---------------------------------- */

export function DeckTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl font-extrabold tracking-tight md:text-5xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-3xl bg-surface p-6 ring-1 ring-border md:p-8">{children}</div>
    </section>
  );
  const fan = view.projects.slice(0, 4);
  const cards = fan.length + 1;

  const hero = (
    <header className="relative overflow-hidden" style={{ background: `linear-gradient(115deg, ${mix(C3, 58, BG)}, ${mix(C2, 58, BG)})` }}>
      <div className="absolute right-4 top-4 z-20 md:right-8">
        <ThemeToggle />
      </div>
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-20 md:px-8 lg:min-h-[92vh] lg:grid-cols-2">
        <div className="min-w-0">
          <h1 className="font-heading text-5xl font-extrabold leading-[0.95] tracking-tight [overflow-wrap:anywhere] lg:text-6xl xl:text-7xl"><Name>{view.name}</Name></h1>
          {view.headline ? <p className="mt-6 max-w-lg text-xl text-foreground/85">{view.headline}</p> : null}
          <div className="mt-5">
            <Availability view={view} />
          </div>
        </div>
        <div aria-hidden className="relative mx-auto h-[340px] w-full max-w-[560px] sm:h-[480px]">
          {[...fan, null].map((project, index) => {
            const offset = index - (cards - 1) / 2;
            return (
              <div
                key={project?.id ?? "me"}
                className="absolute bottom-6 left-1/2 aspect-[5/7] w-[38%] origin-[50%_150%] overflow-hidden rounded-2xl border-[6px] border-white bg-surface shadow-2xl"
                style={{ transform: `translateX(-50%) rotate(${offset * 14}deg)` }}
              >
                {project ? (
                  project.imageUrl ? (
                    <ProjectImage project={project} className="aspect-auto h-full" />
                  ) : (
                    <ProjectArt title={project.title} className="aspect-auto h-full" />
                  )
                ) : (
                  <Portrait view={view} className="h-full w-full" />
                )}
                <span className="holo-foil opacity-60" />
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );

  return (
    <Page
      view={view}
      font={wide}
      hero={hero}
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Skills</h2>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {view.skills.map((skill, index) => (
                <li
                  key={skill}
                  className="flex aspect-[5/7] min-w-0 flex-col items-center justify-center gap-3 rounded-xl border-4 border-white p-2 text-center text-sm font-semibold text-white shadow-lg transition-transform hover:-translate-y-2 hover:rotate-3"
                  style={{ background: `linear-gradient(150deg, ${shade([C1, C2, C3][index % 3], 38)}, ${shade([C2, C3, C1][index % 3], 66)})` }}
                >
                  <Skill name={skill} className="h-10 w-10" />
                  <span className="w-full truncate">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className={heading}>The collection</h2>
            <div className="flex flex-wrap justify-center gap-8 [&>article]:w-full sm:[&>article]:w-[calc(50%-1rem)] lg:[&>article]:w-[calc(33.333%-1.4rem)]">
              {view.projects.map((project, index) => (
                <HoloCard
                  key={project.id}
                  id={`project-${project.id}`}
                  title={project.title}
                  front={
                    <div className="flex h-full flex-col p-4" style={{ background: `linear-gradient(160deg, ${mix([C1, C2, C3][index % 3], 55, BG)}, ${mix([C2, C3, C1][index % 3], 30, BG)})` }}>
                      <div className="flex items-baseline justify-between gap-3 pb-3 [&_span]:text-foreground">
                        <h3 className="truncate font-heading text-xl font-bold">{project.title}</h3>
                        <Stars count={project.stars} />
                      </div>
                      <ProjectImage project={project} className="aspect-[5/4] rounded-lg border-4 border-background" />
                      <p className="mt-4 line-clamp-3 rounded-lg bg-background/85 p-3 text-sm leading-relaxed">
                        {project.description || "Flip for links."}
                      </p>
                      <p className="mt-auto truncate pr-14 text-sm font-medium">{project.tech.slice(0, 3).join(", ")}</p>
                    </div>
                  }
                  back={
                    <div className="flex h-full flex-col overflow-y-auto bg-surface p-6 pb-20">
                      <h3 className="font-heading text-2xl font-bold">{project.title}</h3>
                      <p className="mt-3 leading-relaxed">{project.description}</p>
                      <Tech project={project} />
                      <ProjectLinks project={project} />
                    </div>
                  }
                />
              ))}
            </div>
          </section>
        )
      }}
    />
  );
}

/* ----------------------------------- City ---------------------------------- */

export function CityTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-4xl font-semibold md:text-5xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="rounded-[2rem] bg-surface p-6 md:p-8" style={{ borderBottom: `10px solid ${C1}` }}>
        {children}
      </div>
    </section>
  );

  const hero = (
    <header className="relative overflow-hidden" style={{ background: `linear-gradient(${mix(C2, 42, BG)}, ${mix(C1, 26, BG)} 60%, ${BG})` }}>
      <Clouds />
      <div className="absolute right-4 top-4 z-20 md:right-8">
        <ThemeToggle />
      </div>
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 pt-16 text-center">
        <Portrait view={view} className="mb-5 h-24 w-24 rounded-full border-4 border-background" />
        <h1 className="font-heading text-5xl font-semibold leading-none [overflow-wrap:anywhere] md:text-8xl"><Name>{view.name}</Name></h1>
        {view.headline ? <p className="mt-5 text-lg font-medium md:text-xl">{view.headline}</p> : null}
        <div className="mt-3">
          <Availability view={view} />
        </div>
      </div>
      <div className="relative mx-auto -mt-2 flex max-w-6xl justify-center md:-mt-16">
        <CityScene projects={view.projects} />
      </div>
    </header>
  );

  return (
    <Page
      view={view}
      font={round}
      hero={hero}
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Skills</h2>
            <ul className="flex flex-wrap gap-3">
              {view.skills.map((skill, index) => (
                <li
                  key={skill}
                  className="flex items-center gap-2.5 rounded-2xl px-4 py-3 font-medium"
                  style={{ background: mix([C1, C2, C3][index % 3], 24, BG), borderBottom: `5px solid ${[C1, C2, C3][index % 3]}` }}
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
            <div className="grid gap-8 md:grid-cols-2">
              {view.projects.map((project, index) => (
                <article
                  key={project.id}
                  id={`project-${project.id}`}
                  className="scroll-mt-10 overflow-hidden rounded-[2rem] bg-surface transition-transform duration-300 target:scale-[1.02] hover:-translate-y-1"
                  style={{ borderBottom: `12px solid ${[C1, C2, C3][index % 3]}` }}
                >
                  <ProjectImage project={project} />
                  <div className="rounded-xl p-6">
                    <h3 className="flex flex-wrap items-center gap-3 font-heading text-3xl font-semibold">
                      {project.title}
                      <Stars count={project.stars} />
                    </h3>
                    <p className="mt-2 leading-relaxed text-foreground/85">{project.description}</p>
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

/* ----------------------------------- Prism --------------------------------- */

export function PrismTemplate({ view }: TemplateProps) {
  const heading = "mb-6 font-heading text-3xl font-extrabold tracking-tight xl:text-4xl";
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className={span(id)}>
      <h2 className={heading}>{title}</h2>
      <div className="border-t-2 border-foreground pt-6">{children}</div>
    </section>
  );

  const hero = (
    <header className="relative overflow-hidden" style={{ background: `linear-gradient(120deg, ${mix(C3, 62, BG)}, ${mix(C1, 55, BG)})` }}>
      <div className="absolute right-4 top-4 z-20 md:right-8">
        <ThemeToggle />
      </div>
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 pb-12 pt-20 md:px-8 lg:min-h-screen lg:grid-cols-[1.05fr_1fr] lg:py-0">
        <div className="relative z-10 min-w-0">
          <h1 className="font-heading text-5xl font-extrabold leading-[0.95] tracking-tight [overflow-wrap:anywhere] sm:text-6xl xl:text-7xl"><Name>{view.name}</Name></h1>
          <div className="mt-8 flex items-center gap-5">
            <Portrait view={view} className="h-20 w-20 shrink-0 rounded-[40%_60%_55%_45%]" />
            <div className="space-y-2">
              {view.headline ? <p className="max-w-md text-lg font-medium md:text-xl">{view.headline}</p> : null}
              <Availability view={view} />
            </div>
          </div>
        </div>
        <Shapes className="mx-auto w-full max-w-[640px]" />
      </div>
    </header>
  );

  return (
    <Page
      view={view}
      font={wide}
      hero={hero}
      hud={false}
      blocks={{
        ...textBlocks(view, wrap),
        skills: view.skills.length > 0 && (
          <section id="skills" className={span("skills")}>
            <h2 className={heading}>Skills</h2>
            <ul className="grid grid-cols-2 border-t-2 border-foreground sm:grid-cols-3">
              {view.skills.map((skill) => (
                <li key={skill} className="flex min-w-0 items-center gap-3 border-b border-border py-4 pr-2 font-medium">
                  <Skill name={skill} className="h-6 w-6 shrink-0" />
                  <span className="truncate">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        ),
        projects: view.projects.length > 0 && (
          <section id="projects" className={span("projects")}>
            <h2 className="mb-8 font-heading text-4xl font-extrabold tracking-tight md:text-7xl">Selected work</h2>
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-6">
              {view.projects.map((project, index) => {
                const large = index % 3 === 0;
                return (
                  <article key={project.id} id={`project-${project.id}`} className={cn("group min-w-0", large ? "md:col-span-6" : "md:col-span-3")}>
                    <div className="overflow-hidden rounded-[2rem]">
                      <ProjectImage
                        project={project}
                        className={cn("transition-transform duration-700 group-hover:scale-105", large && "md:aspect-[21/9]")}
                      />
                    </div>
                    <div className={cn("mt-6", large && "md:grid md:grid-cols-2 md:gap-8")}>
                      <h3 className="flex flex-wrap content-start items-center gap-3 font-heading text-3xl font-bold md:text-4xl">
                        {project.title}
                        <Stars count={project.stars} />
                      </h3>
                      <div className="mt-3 rounded-full md:mt-1">
                        <p className="text-lg leading-relaxed text-foreground/80">{project.description}</p>
                        <Tech project={project} />
                        <ProjectLinks project={project} />
                      </div>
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
