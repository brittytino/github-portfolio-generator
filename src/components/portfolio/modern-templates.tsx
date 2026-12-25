import Link from "next/link";
import type { ReactNode } from "react";

import { ContactForm } from "@/components/portfolio/contact-form-card";
import {
  Avatar,
  Flow,
  getSocials,
  period,
  ProjectImage,
  Stars,
  type TemplateProps
} from "@/components/portfolio/sections";
import { SocialIcon } from "@/components/portfolio/social-icon";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { PortfolioView, ProjectView } from "@/lib/portfolio-view";
import { cn } from "@/lib/utils";
import type { SectionKey } from "@/lib/validation";

/* ---------------------------------- Shared --------------------------------- */

const link = "underline decoration-primary decoration-2 underline-offset-4 hover:text-primary";

type Blocks = Partial<Record<SectionKey, ReactNode>>;
type Wrap = (id: SectionKey, title: string, children: ReactNode) => ReactNode;

function ProjectLinks({ project }: { project: ProjectView }) {
  if (!project.liveUrl && !project.githubUrl) {
    return null;
  }
  return (
    <p className="mt-3 flex flex-wrap gap-5 text-sm font-medium">
      {project.liveUrl ? (
        <Link href={project.liveUrl} target="_blank" className={link}>
          Live site
        </Link>
      ) : null}
      {project.githubUrl ? (
        <Link href={project.githubUrl} target="_blank" className={link}>
          Source code
        </Link>
      ) : null}
    </p>
  );
}

function Company({ name, url }: { name: string; url: string }) {
  return url ? (
    <Link href={url} target="_blank" className={link}>
      {name}
    </Link>
  ) : (
    name
  );
}

function Availability({ view }: TemplateProps) {
  return view.settings.availability ? (
    <p className="inline-flex items-center gap-2 text-sm font-medium">
      <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
      {view.settings.availability}
    </p>
  ) : null;
}

function SocialLinks({ view, className }: { view: PortfolioView; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-2 text-sm", className)}>
      {view.email ? (
        <li>
          <Link href={`mailto:${view.email}`} className={link}>
            {view.email}
          </Link>
        </li>
      ) : null}
      {getSocials(view).map((social) => (
        <li key={social.key}>
          <Link href={social.url} target="_blank" className={cn("inline-flex items-center gap-1.5", link)}>
            <SocialIcon name={social.key} className="h-3.5 w-3.5" />
            {social.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Unstyled content for every section except projects. Each template passes `wrap`
 * to give sections its own heading and frame, and overrides blocks it draws itself.
 */
function textBlocks(view: PortfolioView, wrap: Wrap): Blocks {
  return {
    experience:
      view.experience.length > 0 &&
      wrap(
        "experience",
        "Experience",
        <ol className="space-y-7">
          {view.experience.map((item, index) => (
            <li key={index}>
              <h3 className="font-semibold">
                {item.role}, <Company name={item.company} url={item.url} />
              </h3>
              <p className="mt-0.5 text-sm text-muted">
                {[period(item), item.location].filter(Boolean).join(" · ")}
              </p>
              {item.summary ? <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{item.summary}</p> : null}
            </li>
          ))}
        </ol>
      ),
    skills:
      view.skills.length > 0 &&
      wrap(
        "skills",
        "Skills",
        <ul className="flex flex-wrap gap-2 text-sm">
          {view.skills.map((skill) => (
            <li key={skill} className="border border-border px-2.5 py-1">
              {skill}
            </li>
          ))}
        </ul>
      ),
    about:
      view.showAbout &&
      Boolean(view.bio || view.location) &&
      wrap(
        "about",
        "About",
        <div className="space-y-3 leading-relaxed">
          {view.bio ? <p className="whitespace-pre-line">{view.bio}</p> : null}
          {view.location ? <p className="text-sm text-muted">Based in {view.location}</p> : null}
        </div>
      ),
    education:
      view.education.length > 0 &&
      wrap(
        "education",
        "Education",
        <ul className="space-y-5">
          {view.education.map((item, index) => (
            <li key={index}>
              <h3 className="font-semibold">{item.school}</h3>
              <p className="mt-0.5 text-sm text-muted">{[item.degree, period(item)].filter(Boolean).join(" · ")}</p>
              {item.summary ? <p className="mt-2 whitespace-pre-line text-sm">{item.summary}</p> : null}
            </li>
          ))}
        </ul>
      ),
    certifications:
      view.certifications.length > 0 &&
      wrap(
        "certifications",
        "Certifications",
        <ul className="space-y-3">
          {view.certifications.map((item, index) => (
            <li key={index} className="text-sm">
              <span className="font-semibold">
                <Company name={item.name} url={item.url} />
              </span>
              <span className="text-muted">
                {[item.issuer, item.date].filter(Boolean).map((part) => ` · ${part}`)}
              </span>
            </li>
          ))}
        </ul>
      ),
    testimonials:
      view.testimonials.length > 0 &&
      wrap(
        "testimonials",
        "Testimonials",
        <div className="space-y-6">
          {view.testimonials.map((item, index) => (
            <figure key={index}>
              <blockquote className="leading-relaxed">“{item.quote}”</blockquote>
              <figcaption className="mt-2 text-sm text-muted">
                {[item.author, item.title].filter(Boolean).join(", ")}
              </figcaption>
            </figure>
          ))}
        </div>
      ),
    resume:
      Boolean(view.resumeUrl) &&
      wrap(
        "resume",
        "Resume",
        <Link href={view.resumeUrl} target="_blank" className={cn("font-medium", link)}>
          Open my resume
        </Link>
      ),
    contact:
      view.showContact &&
      wrap(
        "contact",
        "Contact",
        <div className="space-y-6">
          <SocialLinks view={view} />
          <ContactForm recipientUsername={view.username} />
        </div>
      )
  };
}

/* --------------------------------- Terminal -------------------------------- */

const terminalCommands: Record<SectionKey, string> = {
  projects: "ls -la ./projects",
  experience: "git log --career",
  skills: "cat skills.txt",
  about: "whoami",
  education: "cat education.md",
  certifications: "ls ./certificates",
  testimonials: "cat reviews.log",
  resume: "open resume.pdf",
  contact: "./send-message.sh"
};

export function TerminalTemplate({ view }: TemplateProps) {
  const prompt = `${view.username.toLowerCase()}@portfolio`;
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className="mt-10">
      <h2 className="mb-4 break-words text-sm font-normal">
        <span className="sr-only">{title}</span>
        <span aria-hidden>
          <span className="font-bold text-primary">{prompt}</span>
          <span className="text-muted">:~$ </span>
          {terminalCommands[id]}
        </span>
      </h2>
      <div className="border-l border-border pl-4 md:pl-6">{children}</div>
    </section>
  );

  return (
    <div className="relative z-10 mx-auto max-w-4xl px-4 py-8 font-mono md:py-14 [&_.rounded-2xl]:rounded-none">
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-4 py-2 text-xs text-muted">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
            <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
            <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
          </span>
          <span className="truncate px-3">{prompt}: ~</span>
          <ThemeToggle />
        </div>

        <div className="p-5 md:p-10">
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
            {view.name}
            <span className="ml-2 inline-block h-[0.9em] w-[0.5em] translate-y-[0.12em] animate-pulse bg-primary" aria-hidden />
          </h1>
          {view.headline ? <p className="mt-4 text-muted"># {view.headline}</p> : null}
          <div className="mt-3">
            <Availability view={view} />
          </div>

          <Flow
            view={view}
            blocks={{
              ...textBlocks(view, wrap),
              projects:
                view.projects.length > 0 &&
                wrap(
                  "projects",
                  "Projects",
                  <ul className="space-y-7">
                    {view.projects.map((project) => (
                      <li key={project.id}>
                        <h3 className="flex flex-wrap items-center gap-3 font-bold">
                          {project.title}/ <Stars count={project.stars} />
                        </h3>
                        {project.description ? (
                          <p className="mt-1 text-sm leading-relaxed text-muted">{project.description}</p>
                        ) : null}
                        {project.tech.length > 0 ? (
                          <p className="mt-2 text-xs">[{project.tech.join(", ")}]</p>
                        ) : null}
                        <ProjectLinks project={project} />
                      </li>
                    ))}
                  </ul>
                )
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------- IDE ----------------------------------- */

const ideFiles: Record<SectionKey, string> = {
  projects: "projects.ts",
  experience: "experience.ts",
  skills: "skills.json",
  about: "README.md",
  education: "education.md",
  certifications: "certifications.md",
  testimonials: "reviews.md",
  resume: "resume.pdf",
  contact: "contact.tsx"
};

export function IdeTemplate({ view }: TemplateProps) {
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className="border-b border-border">
      <h2 className="flex items-center justify-between border-b border-border bg-surface px-4 py-2 font-mono text-xs md:px-6">
        <span className="border-b-2 border-primary pb-0.5">{ideFiles[id]}</span>
        <span className="text-muted">{title}</span>
      </h2>
      <div className="flex">
        <div
          aria-hidden
          className="hidden w-14 shrink-0 select-none overflow-hidden border-r border-border/60 py-6 pr-3 text-right font-mono text-xs leading-6 text-muted/60 sm:block"
          style={{ contain: "size" }}
        >
          {Array.from({ length: 80 }, (_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <div className="min-w-0 flex-1 p-4 md:p-6">{children}</div>
      </div>
    </section>
  );

  const blocks: Blocks = {
    ...textBlocks(view, wrap),
    skills:
      view.skills.length > 0 &&
      wrap(
        "skills",
        "Skills",
        <pre className="whitespace-pre-wrap font-mono text-sm leading-6">
          {"[\n"}
          {view.skills.map((skill, index) => (
            <span key={skill}>
              {"  "}
              <span className="rounded bg-primary/15 px-1">&quot;{skill}&quot;</span>
              {index < view.skills.length - 1 ? ",\n" : "\n"}
            </span>
          ))}
          {"]"}
        </pre>
      ),
    projects:
      view.projects.length > 0 &&
      wrap(
        "projects",
        "Projects",
        <div className="grid gap-4 xl:grid-cols-2">
          {view.projects.map((project) => (
            <article key={project.id} className="border border-border bg-surface p-5">
              <ProjectImage project={project} className="mb-4 border border-border" />
              <h3 className="flex flex-wrap items-center gap-3 font-mono font-bold">
                {project.title}
                <Stars count={project.stars} />
              </h3>
              {project.description ? (
                <p className="mt-2 text-sm leading-relaxed text-muted">{project.description}</p>
              ) : null}
              {project.tech.length > 0 ? (
                <p className="mt-3 font-mono text-xs text-muted">import &#123; {project.tech.join(", ")} &#125;</p>
              ) : null}
              <ProjectLinks project={project} />
            </article>
          ))}
        </div>
      )
  };

  return (
    <div className="relative z-10 flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto border-r border-border bg-surface p-4 font-mono text-sm lg:block">
        <p className="mb-4 text-xs text-muted">Explorer</p>
        <p className="truncate font-bold">{view.username}</p>
        <nav className="mt-2 border-l border-border pl-3">
          {view.settings.order
            .filter((key) => blocks[key])
            .map((key) => (
              <a key={key} href={`#${key}`} className="block py-1 text-muted hover:text-foreground">
                {ideFiles[key]}
              </a>
            ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-border px-4 py-10 md:px-10 md:py-16">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="font-mono text-sm text-muted">{"/** Portfolio */"}</p>
              <h1 className="mt-3 font-mono text-3xl font-bold tracking-tight md:text-5xl">
                <span className="text-muted">const </span>
                {view.name}
              </h1>
              {view.headline ? <p className="mt-4 text-lg text-muted">{view.headline}</p> : null}
              <div className="mt-3">
                <Availability view={view} />
              </div>
            </div>
            <ThemeToggle />
          </div>
        </header>
        <Flow view={view} blocks={blocks} />
      </div>
    </div>
  );
}

/* --------------------------------- Timeline -------------------------------- */

export function TimelineTemplate({ view }: TemplateProps) {
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className="grid gap-4 md:grid-cols-[180px_1fr] md:gap-10">
      <h2 className="font-heading text-xl font-bold tracking-tight md:text-right">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );

  const milestone = (key: number, date: string, children: ReactNode) => (
    <li key={key} className="relative pb-10 pl-8 last:pb-0">
      <span className="absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-[3px] border-primary bg-background" aria-hidden />
      {date ? <p className="text-sm font-medium text-muted">{date}</p> : null}
      {children}
    </li>
  );

  return (
    <div className="relative z-10 mx-auto max-w-5xl px-4 pb-20 pt-14 md:pt-20">
      <header className="mb-20 flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-10">
        <Avatar view={view} className="h-28 w-28 rounded-full border-4 border-primary md:h-40 md:w-40" />
        <div>
          <h1 className="font-heading text-4xl font-bold tracking-tight md:text-6xl">{view.name}</h1>
          {view.headline ? <p className="mt-3 text-lg text-muted md:text-xl">{view.headline}</p> : null}
          <div className="mt-4">
            <Availability view={view} />
          </div>
        </div>
      </header>

      <div className="space-y-20">
        <Flow
          view={view}
          blocks={{
            ...textBlocks(view, wrap),
            experience:
              view.experience.length > 0 &&
              wrap(
                "experience",
                "Experience",
                <ol className="border-l border-border">
                  {view.experience.map((item, index) =>
                    milestone(
                      index,
                      period(item),
                      <>
                        <h3 className="mt-1 text-lg font-bold">{item.role}</h3>
                        <p className="text-sm">
                          <Company name={item.company} url={item.url} />
                          {item.location ? <span className="text-muted"> · {item.location}</span> : null}
                        </p>
                        {item.summary ? (
                          <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{item.summary}</p>
                        ) : null}
                      </>
                    )
                  )}
                </ol>
              ),
            education:
              view.education.length > 0 &&
              wrap(
                "education",
                "Education",
                <ol className="border-l border-border">
                  {view.education.map((item, index) =>
                    milestone(
                      index,
                      period(item),
                      <>
                        <h3 className="mt-1 text-lg font-bold">{item.school}</h3>
                        {item.degree ? <p className="text-sm">{item.degree}</p> : null}
                        {item.summary ? (
                          <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{item.summary}</p>
                        ) : null}
                      </>
                    )
                  )}
                </ol>
              ),
            projects:
              view.projects.length > 0 &&
              wrap(
                "projects",
                "Projects",
                <div className="grid gap-8 sm:grid-cols-2">
                  {view.projects.map((project) => (
                    <article key={project.id}>
                      <ProjectImage project={project} className="mb-4 rounded-lg border border-border" />
                      <h3 className="flex flex-wrap items-center gap-3 text-lg font-bold">
                        {project.title}
                        <Stars count={project.stars} />
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{project.description}</p>
                      {project.tech.length > 0 ? <p className="mt-2 text-sm">{project.tech.join(", ")}</p> : null}
                      <ProjectLinks project={project} />
                    </article>
                  ))}
                </div>
              )
          }}
        />
      </div>
    </div>
  );
}

/* -------------------------------- Newspaper -------------------------------- */

export function NewspaperTemplate({ view }: TemplateProps) {
  const [lead, ...rest] = view.projects;
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className="border-t-2 border-foreground pt-4">
      <h2 className="mb-4 text-2xl font-bold italic">{title}</h2>
      {children}
    </section>
  );

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-6 font-serif">
      <header className="text-center">
        <div className="flex items-center justify-between border-b border-foreground pb-2 text-sm">
          <span>{view.location || "Worldwide edition"}</span>
          <ThemeToggle />
        </div>
        <h1 className="py-6 text-5xl font-black leading-none tracking-tight md:text-8xl">{view.name}</h1>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-1 border-y-4 border-double border-foreground py-2 text-sm">
          {view.headline ? <p className="italic">{view.headline}</p> : <p className="italic">Selected work and notes</p>}
          <Availability view={view} />
        </div>
      </header>

      <div className="mt-10 space-y-12">
        <Flow
          view={view}
          blocks={{
            ...textBlocks(view, wrap),
            about:
              view.showAbout &&
              Boolean(view.bio) &&
              wrap(
                "about",
                "About the author",
                <div className="gap-8 md:flex">
                  <Avatar view={view} className="mb-4 h-40 w-40 shrink-0 border border-foreground grayscale" />
                  <p className="whitespace-pre-line text-lg leading-relaxed first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.8]">
                    {view.bio}
                  </p>
                </div>
              ),
            projects: lead && (
              <section id="projects">
                <h2 className="sr-only">Projects</h2>
                <article className={cn("gap-8 pb-10", lead.imageUrl && "grid md:grid-cols-2")}>
                  <ProjectImage project={lead} className="border border-foreground" />
                  <div>
                    <h3 className="text-4xl font-bold leading-tight md:text-5xl">{lead.title}</h3>
                    <p className="mt-4 text-lg leading-relaxed">{lead.description}</p>
                    {lead.tech.length > 0 ? <p className="mt-3 text-sm italic text-muted">{lead.tech.join(", ")}</p> : null}
                    <ProjectLinks project={lead} />
                  </div>
                </article>
                {rest.length > 0 ? (
                  <div className="gap-8 border-t border-foreground pt-6 md:columns-2 lg:columns-3">
                    {rest.map((project) => (
                      <article key={project.id} className="mb-8 break-inside-avoid border-b border-border pb-6">
                        <ProjectImage project={project} className="mb-3 border border-border" />
                        <h3 className="text-2xl font-bold leading-snug">{project.title}</h3>
                        <p className="mt-2 leading-relaxed">{project.description}</p>
                        {project.tech.length > 0 ? (
                          <p className="mt-2 text-sm italic text-muted">{project.tech.join(", ")}</p>
                        ) : null}
                        <ProjectLinks project={project} />
                      </article>
                    ))}
                  </div>
                ) : null}
              </section>
            )
          }}
        />
      </div>
    </div>
  );
}

/* ----------------------------------- Split --------------------------------- */

export function SplitTemplate({ view }: TemplateProps) {
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className="border-b border-border px-6 py-12 last:border-0 md:px-12 md:py-16">
      <h2 className="mb-8 font-heading text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
      {children}
    </section>
  );

  return (
    <div className="relative z-10 lg:grid lg:grid-cols-[42%_1fr]">
      <header className="flex flex-col justify-between gap-12 bg-primary p-6 text-primary-foreground md:p-12 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between">
          <Avatar view={view} className="h-16 w-16 rounded-full" />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div>
          <h1 className="break-words font-heading text-5xl font-black leading-[0.95] tracking-tighter md:text-7xl">
            {view.name}
          </h1>
          {view.headline ? <p className="mt-6 text-xl font-medium">{view.headline}</p> : null}
          {view.settings.availability ? <p className="mt-3 text-sm">{view.settings.availability}</p> : null}
        </div>
        <ul className="flex flex-wrap gap-5">
          {getSocials(view).map((social) => (
            <li key={social.key}>
              <Link href={social.url} target="_blank" aria-label={social.label} className="block p-1 hover:opacity-70">
                <SocialIcon name={social.key} className="h-5 w-5" />
              </Link>
            </li>
          ))}
        </ul>
      </header>

      <div className="min-w-0">
        <Flow
          view={view}
          blocks={{
            ...textBlocks(view, wrap),
            projects:
              view.projects.length > 0 &&
              wrap(
                "projects",
                "Projects",
                <div className="space-y-12">
                  {view.projects.map((project) => (
                    <article key={project.id}>
                      <ProjectImage project={project} className="mb-5" />
                      <h3 className="flex flex-wrap items-center gap-3 text-xl font-bold md:text-2xl">
                        {project.title}
                        <Stars count={project.stars} />
                      </h3>
                      <p className="mt-2 leading-relaxed text-muted">{project.description}</p>
                      {project.tech.length > 0 ? <p className="mt-3 text-sm">{project.tech.join(" / ")}</p> : null}
                      <ProjectLinks project={project} />
                    </article>
                  ))}
                </div>
              )
          }}
        />
      </div>
    </div>
  );
}

/* ---------------------------------- Minimal -------------------------------- */

export function MinimalTemplate({ view }: TemplateProps) {
  const wrap: Wrap = (id, title, children) => (
    <section id={id}>
      <h2 className="mb-5 font-semibold text-muted">{title}</h2>
      {children}
    </section>
  );

  return (
    <div className="relative z-10 mx-auto max-w-2xl px-5 pb-24 pt-16 md:pt-28">
      <header className="mb-20">
        <div className="flex items-start justify-between gap-6">
          <h1 className="text-3xl font-semibold tracking-tight">{view.name}</h1>
          <ThemeToggle />
        </div>
        {view.headline ? <p className="mt-2 text-lg text-muted">{view.headline}</p> : null}
        <div className="mt-4">
          <Availability view={view} />
        </div>
      </header>

      <div className="space-y-16">
        <Flow
          view={view}
          blocks={{
            ...textBlocks(view, wrap),
            skills: view.skills.length > 0 && wrap("skills", "Skills", <p className="leading-loose">{view.skills.join(", ")}</p>),
            projects:
              view.projects.length > 0 &&
              wrap(
                "projects",
                "Projects",
                <ul className="space-y-8">
                  {view.projects.map((project) => (
                    <li key={project.id}>
                      <h3 className="flex flex-wrap items-center gap-3 font-semibold">
                        <Company name={project.title} url={project.liveUrl || project.githubUrl} />
                        <Stars count={project.stars} />
                      </h3>
                      <p className="mt-1.5 leading-relaxed text-muted">{project.description}</p>
                    </li>
                  ))}
                </ul>
              )
          }}
        />
      </div>
    </div>
  );
}

/* ----------------------------------- Retro --------------------------------- */

function RetroWindow({ id, title, children, className }: { id?: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section
      id={id}
      className={cn("border-2 border-foreground bg-surface shadow-[5px_5px_0_0_hsl(var(--foreground)/0.35)]", className)}
    >
      <div className="flex items-center justify-between bg-primary px-3 py-1.5 text-primary-foreground">
        <h2 className="truncate font-mono text-sm font-bold">{title}</h2>
        <span className="flex gap-1" aria-hidden>
          {["_", "□", "×"].map((glyph) => (
            <span key={glyph} className="grid h-5 w-5 place-items-center border border-current font-mono text-xs leading-none">
              {glyph}
            </span>
          ))}
        </span>
      </div>
      <div className="p-5 md:p-6">{children}</div>
    </section>
  );
}

export function RetroTemplate({ view }: TemplateProps) {
  const wrap: Wrap = (id, title, children) => (
    <RetroWindow id={id} title={title} className={cn((id === "contact" || id === "experience") && "lg:col-span-2")}>
      {children}
    </RetroWindow>
  );

  return (
    <div
      className="relative z-10 min-h-screen px-4 py-10 md:py-16 [&_.rounded-2xl]:rounded-none"
      style={{ backgroundImage: "radial-gradient(hsl(var(--border)) 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }}
    >
      <div className="mx-auto max-w-6xl space-y-8">
        <RetroWindow title={`${view.username}.exe`}>
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            <Avatar view={view} className="h-28 w-28 border-2 border-foreground [image-rendering:pixelated]" />
            <div className="min-w-0 flex-1">
              <h1 className="font-mono text-3xl font-bold tracking-tight md:text-5xl">{view.name}</h1>
              {view.headline ? <p className="mt-3 text-lg">{view.headline}</p> : null}
              <div className="mt-2">
                <Availability view={view} />
              </div>
            </div>
            <ThemeToggle />
          </div>
        </RetroWindow>

        <div className="grid items-start gap-8 lg:grid-cols-2">
          <Flow
            view={view}
            blocks={{
              ...textBlocks(view, wrap),
              projects:
                view.projects.length > 0 &&
                view.projects.map((project, index) => (
                  <RetroWindow key={project.id} id={index === 0 ? "projects" : undefined} title={project.title}>
                    <ProjectImage project={project} className="mb-4 border-2 border-foreground" />
                    <p className="leading-relaxed">{project.description || "No description yet."}</p>
                    {project.tech.length > 0 ? <p className="mt-3 font-mono text-xs text-muted">{project.tech.join(" + ")}</p> : null}
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <ProjectLinks project={project} />
                      <Stars count={project.stars} />
                    </div>
                  </RetroWindow>
                ))
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Showcase -------------------------------- */

export function ShowcaseTemplate({ view }: TemplateProps) {
  const wrap: Wrap = (id, title, children) => (
    <section id={id} className="mx-auto max-w-3xl">
      <h2 className="mb-6 font-heading text-3xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 pb-24 md:px-8">
      <header className="flex min-h-[60vh] flex-col justify-center py-20">
        <div className="mb-10 flex items-center justify-between">
          <Avatar view={view} className="h-14 w-14 rounded-full" />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <h1 className="max-w-5xl font-heading text-5xl font-bold leading-[1.02] tracking-tighter md:text-8xl">
          {view.name}
          {view.headline ? <span className="block text-muted">{view.headline}</span> : null}
        </h1>
        <div className="mt-8">
          <Availability view={view} />
        </div>
      </header>

      <div className="space-y-28">
        <Flow
          view={view}
          blocks={{
            ...textBlocks(view, wrap),
            projects: view.projects.length > 0 && (
              <section id="projects" className="space-y-24">
                <h2 className="sr-only">Projects</h2>
                {view.projects.map((project, index) => (
                  <article key={project.id} className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
                    <div className={cn("overflow-hidden rounded-2xl bg-surface", index % 2 === 1 && "lg:order-2")}>
                      {project.imageUrl ? (
                        <ProjectImage project={project} />
                      ) : (
                        <div
                          aria-hidden
                          className="grid aspect-video place-items-center bg-primary font-heading text-[8rem] font-black leading-none text-primary-foreground md:text-[12rem]"
                        >
                          {project.title.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="flex flex-wrap items-center gap-3 font-heading text-3xl font-bold tracking-tight md:text-4xl">
                        {project.title}
                        <Stars count={project.stars} />
                      </h3>
                      <p className="mt-4 text-lg leading-relaxed text-muted">{project.description}</p>
                      {project.tech.length > 0 ? <p className="mt-4 text-sm font-medium">{project.tech.join(", ")}</p> : null}
                      <ProjectLinks project={project} />
                    </div>
                  </article>
                ))}
              </section>
            )
          }}
        />
      </div>
    </div>
  );
}
