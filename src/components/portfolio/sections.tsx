import Link from "next/link";
import { ExternalLink, FileDown, Github, Linkedin, Mail, MapPin, Sparkles, Star, UserRound } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import { ProjectArt } from "@/components/portfolio/art/project-art";
import { ContactFormCard } from "@/components/portfolio/contact-form-card";
import { SocialIcon } from "@/components/portfolio/social-icon";
import { TechPill } from "@/components/portfolio/tech-pill";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Card } from "@/components/ui/card";
import type { PortfolioView, ProjectView } from "@/lib/portfolio-view";
import { SOCIALS } from "@/lib/socials";
import { cn } from "@/lib/utils";
import type { SectionKey } from "@/lib/validation";

export type TemplateProps = { view: PortfolioView };

/** The owner's social links in display order. */
export function getSocials(view: PortfolioView) {
  return SOCIALS.filter((social) => view.links[social.key]).map((social) => ({
    ...social,
    url: view.links[social.key]
  }));
}

export function displayUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function period(item: { start: string; end: string }) {
  return [item.start, item.end].filter(Boolean).join(" – ");
}

/** Renders blocks in the owner's section order. Blocks a template places itself are omitted. */
export function Flow({
  view,
  blocks
}: {
  view: PortfolioView;
  blocks: Partial<Record<SectionKey, ReactNode>>;
}) {
  return view.settings.order.map((key) =>
    blocks[key] ? <Fragment key={key}>{blocks[key]}</Fragment> : null
  );
}

export function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
      <p className="mt-1 text-sm text-muted md:text-base">{description}</p>
    </div>
  );
}

export function ProjectImage({ project, className }: { project: ProjectView; className?: string }) {
  if (!project.imageUrl) {
    return <ProjectArt title={project.title} tech={project.tech} className={className} />;
  }
  return (
    // Owners can link an image from any host, which next/image would have to allow-list.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={project.imageUrl}
      alt={`Screenshot of ${project.title}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={cn("aspect-video w-full object-cover", className)}
    />
  );
}

export function Avatar({ view, className }: { view: PortfolioView; className?: string }) {
  if (!view.avatarUrl) {
    return null;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={view.avatarUrl} alt={view.name} width={160} height={160} className={cn("object-cover", className)} />
  );
}

export function Stars({ count }: { count: number }) {
  return count > 0 ? (
    <span className="inline-flex items-center gap-1 text-sm font-normal text-muted" title={`${count} GitHub stars`}>
      <Star className="h-3.5 w-3.5" aria-hidden />
      {count.toLocaleString("en-US")}
    </span>
  ) : null;
}

export function Topbar({ view }: TemplateProps) {
  const nav = view.settings.order
    .filter(
      (key) =>
        (key === "projects" && view.projects.length > 0) ||
        (key === "experience" && view.experience.length > 0) ||
        (key === "skills" && view.skills.length > 0) ||
        (key === "about" && view.showAbout) ||
        (key === "contact" && view.showContact)
    )
    .map((key) => ({ key, label: key[0].toUpperCase() + key.slice(1) }));

  return (
    <header className="sticky top-3 z-30 px-4 pt-4 md:px-6">
      <div className="glass mx-auto flex w-full max-w-6xl items-center justify-between rounded-2xl border border-border bg-surface/80 px-4 py-3 md:px-6">
        <Link
          href={`/${view.username}`}
          prefetch={false}
          className="flex min-w-0 items-center gap-2 font-heading text-base font-semibold tracking-tight md:text-lg"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{view.name}</span>
        </Link>

        <nav className="hidden items-center gap-4 text-sm text-muted md:flex">
          {nav.map((item) => (
            <a key={item.key} href={`#${item.key}`} className="transition-colors hover:text-foreground">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href={view.links.github}
            target="_blank"
            aria-label="GitHub profile"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/90 text-muted transition-colors hover:text-foreground"
          >
            <Github className="h-4 w-4" />
          </Link>
          {view.email ? (
            <Link
              href={`mailto:${view.email}`}
              className="hidden rounded-full border border-border bg-surface/90 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground md:inline-flex"
            >
              Hire Me
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}

/** Headline and availability, shown under the name in every hero. */
export function HeroMeta({ view, className }: { view: PortfolioView; className?: string }) {
  if (!view.headline && !view.settings.availability) {
    return null;
  }
  return (
    <header className={cn("mt-4 flex flex-wrap items-center gap-3", className)}>
      {view.headline ? <p className="text-lg font-semibold md:text-xl">{view.headline}</p> : null}
      {view.settings.availability ? (
        <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
          <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
          {view.settings.availability}
        </span>
      ) : null}
    </header>
  );
}

export function SkillsSection({ skills }: { skills: string[] }) {
  if (skills.length === 0) {
    return null;
  }

  return (
    <section id="skills" className="space-y-4">
      <SectionTitle
        title="Technical Skills"
        description="Core tools and technologies used in production development."
      />
      <Card>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <TechPill
              key={skill}
              tech={skill}
              className="bg-foreground/5 hover:bg-foreground/10"
            />
          ))}
        </div>
      </Card>
    </section>
  );
}

export function AboutSection({ view }: TemplateProps) {
  if (!view.showAbout) {
    return null;
  }

  return (
    <section id="about" className="space-y-4">
      <SectionTitle title="About" description="Professional summary and personal profile." />
      <Card>
        {view.bio ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted md:text-base">{view.bio}</p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted md:text-sm">
          {view.location ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4 text-primary" />
              {view.location}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <UserRound className="h-4 w-4 text-primary" />@{view.username}
          </span>
        </div>
      </Card>
    </section>
  );
}

export function ExperienceSection({ view }: TemplateProps) {
  if (view.experience.length === 0) {
    return null;
  }
  return (
    <section id="experience" className="space-y-4">
      <SectionTitle title="Experience" description="Roles and responsibilities." />
      <Card className="space-y-8">
        {view.experience.map((item, index) => (
          <div key={index}>
            <h3 className="font-heading text-lg font-bold tracking-tight">{item.role}</h3>
            <p className="mt-1 text-sm">
              {item.url ? (
                <Link href={item.url} target="_blank" className="font-medium underline underline-offset-4">
                  {item.company}
                </Link>
              ) : (
                <span className="font-medium">{item.company}</span>
              )}
              <span className="text-muted">
                {[period(item), item.location].filter(Boolean).map((part) => ` · ${part}`)}
              </span>
            </p>
            {item.summary ? (
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{item.summary}</p>
            ) : null}
          </div>
        ))}
      </Card>
    </section>
  );
}

export function EducationSection({ view }: TemplateProps) {
  if (view.education.length === 0) {
    return null;
  }
  return (
    <section id="education" className="space-y-4">
      <SectionTitle title="Education" description="Degrees and courses." />
      <Card className="space-y-6">
        {view.education.map((item, index) => (
          <div key={index}>
            <h3 className="font-heading text-lg font-bold tracking-tight">{item.school}</h3>
            <p className="mt-1 text-sm text-muted">{[item.degree, period(item)].filter(Boolean).join(" · ")}</p>
            {item.summary ? <p className="mt-2 whitespace-pre-line text-sm text-muted">{item.summary}</p> : null}
          </div>
        ))}
      </Card>
    </section>
  );
}

export function CertificationsSection({ view }: TemplateProps) {
  if (view.certifications.length === 0) {
    return null;
  }
  return (
    <section id="certifications" className="space-y-4">
      <SectionTitle title="Certifications" description="Credentials and awards." />
      <Card className="grid gap-5 sm:grid-cols-2">
        {view.certifications.map((item, index) => (
          <div key={index}>
            <h3 className="font-semibold">
              {item.url ? (
                <Link href={item.url} target="_blank" className="underline underline-offset-4">
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
            </h3>
            <p className="mt-1 text-sm text-muted">{[item.issuer, item.date].filter(Boolean).join(" · ")}</p>
          </div>
        ))}
      </Card>
    </section>
  );
}

export function TestimonialsSection({ view }: TemplateProps) {
  return (
    <>
      {view.testimonials.length > 0 ? (
        <section id="testimonials" className="space-y-4">
          <SectionTitle title="Testimonials" description="What people say about working together." />
          <div className="grid gap-6 md:grid-cols-2">
            {view.testimonials.map((item, index) => (
              <Card key={index}>
                <blockquote className="text-sm leading-relaxed md:text-base">“{item.quote}”</blockquote>
                <p className="mt-4 text-sm font-semibold">{item.author}</p>
                {item.title ? <p className="text-sm text-muted">{item.title}</p> : null}
              </Card>
            ))}
          </div>
        </section>
      ) : null}
      {view.showRecommendations ? <RecommendationSection linkedin={view.links.linkedin} /> : null}
    </>
  );
}

export function ResumeSection({ resumeUrl }: { resumeUrl: string }) {
  if (!resumeUrl) {
    return null;
  }

  return (
    <section id="resume">
      <Link
        href={resumeUrl}
        prefetch={false}
        target="_blank"
        className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-primary/20 bg-primary/5 p-6 transition-all duration-300 hover:border-primary/40 hover:bg-primary/10 hover:shadow-glow sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="absolute right-0 top-0 -z-10 h-[150%] w-[150%] translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[80px]" />
        
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-foreground md:text-2xl">
            <FileDown className="h-5 w-5 text-primary" />
            Resume
          </h2>
          <p className="text-sm text-foreground/70">
            Download or view my full professional background.
          </p>
        </div>
        
        <div className="mt-4 inline-flex items-center justify-center rounded-2xl bg-primary px-5 py-2.5 font-medium text-primary-foreground shadow-sm transition-transform group-hover:scale-105 sm:mt-0">
          Open Resume
        </div>
      </Link>
    </section>
  );
}

function RecommendationSection({ linkedin }: { linkedin?: string }) {
  if (!linkedin) {
    return null;
  }

  return (
    <section id="recommendations">
      <Link
        href={linkedin}
        target="_blank"
        className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-surface p-6 transition-all duration-300 hover:border-border/80 hover:bg-surface/80 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-foreground md:text-2xl">
            <Linkedin className="h-5 w-5 text-[#0A66C2]" />
            Recommendations
          </h2>
          <p className="text-sm text-muted">
            Read what others say about my work on LinkedIn.
          </p>
        </div>
        
        <div className="mt-4 inline-flex items-center text-sm font-semibold text-primary transition-colors group-hover:text-primary/80 sm:mt-0">
          View Profile &rarr;
        </div>
      </Link>
    </section>
  );
}

export function ContactSection({ view }: TemplateProps) {
  if (!view.showContact) {
    return null;
  }

  const channels = [
    ...(view.email
      ? [{ key: "email", label: "Email", url: `mailto:${view.email}`, detail: view.email }]
      : []),
    ...getSocials(view).map((social) => ({ ...social, detail: displayUrl(social.url) }))
  ];

  return (
    <section id="contact" className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
      <div className="flex min-w-0 flex-col space-y-6">
        <div>
          <h2 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">Get in Touch</h2>
          <p className="mt-2 text-base text-muted">
            Professional channels for collaborations and opportunities. Feel free to reach out directly.
          </p>
        </div>

        <div className={cn("grid gap-4", channels.length > 4 && "sm:grid-cols-2")}>
          {channels.map((channel) => (
            <Link
              key={channel.key}
              href={channel.url}
              target={channel.key === "email" ? undefined : "_blank"}
              className="group flex min-w-0 items-center gap-4 rounded-2xl border border-border/50 bg-surface/50 p-4 text-left transition-all hover:bg-foreground/5 hover:shadow-sm"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {channel.key === "email" ? (
                  <Mail className="h-5 w-5" />
                ) : (
                  <SocialIcon name={channel.key} className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{channel.label}</p>
                <p className="truncate text-sm text-muted">{channel.detail}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <ContactFormCard recipientUsername={view.username} recipientName={view.name} />
    </section>
  );
}

export function ProjectsGrid({ projects }: { projects: ProjectView[] }) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <section id="projects" className="space-y-6 lg:space-y-8">
      <SectionTitle title="Projects" description="Selected production work and shipped products." />

      <div className="grid gap-6 md:grid-cols-2 lg:gap-8 text-left">
        {projects.map((project) => (
          <Card key={project.id} className="glass flex h-full flex-col border-border/60 bg-surface/50 p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md lg:p-8">
            <ProjectImage project={project} className="mb-6 rounded-xl border border-border/60" />
            <h3 className="flex flex-wrap items-center gap-3 font-heading text-2xl font-bold tracking-tight">
              {project.title}
              <Stars count={project.stars} />
            </h3>
            {project.description ? (
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted line-clamp-3 md:text-base">{project.description}</p>
            ) : null}

            {project.tech.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {project.tech
                  .slice(0, 6)
                  .map((tech) => (
                    <TechPill key={tech} tech={tech} className="bg-background border-border/50 text-xs py-1 px-2.5 shadow-sm" />
                  ))}
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm font-semibold">
              {project.githubUrl ? (
                <Link
                  href={project.githubUrl}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-primary transition-colors hover:text-primary/80"
                >
                  <Github className="h-4 w-4" />
                  GitHub Repo
                </Link>
              ) : null}
              {project.liveUrl ? (
                <Link
                  href={project.liveUrl}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-primary transition-colors hover:text-primary/80"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Project
                </Link>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function ProjectsList({ projects }: { projects: ProjectView[] }) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <section id="projects" className="space-y-6 lg:space-y-8">
      <SectionTitle title="Projects" description="Clean, timeline-like presentation of project work." />
      <div className="space-y-4 md:space-y-6">
        {projects.map((project) => (
          <Card key={project.id} className="glass grid gap-4 border-border/60 bg-surface/50 p-6 shadow-sm transition-colors hover:bg-surface/80 md:grid-cols-[auto_1fr_auto] md:items-center lg:p-8">
            <ProjectImage project={project} className="rounded-xl md:w-52" />

            <div className="overflow-hidden">
              <h3 className="truncate font-heading text-xl font-bold tracking-tight md:text-2xl">{project.title} <Stars count={project.stars} /></h3>
              {project.description ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted md:text-base">{project.description}</p> : null}
              {project.tech.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {project.tech.slice(0, 5).map((tech) => (
                    <TechPill key={tech} tech={tech} className="bg-foreground/5" />
                  ))}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2 md:justify-end">
              {project.githubUrl ? (
                <Link
                  href={project.githubUrl}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
                >
                  <Github className="h-4 w-4" />
                  Repo
                </Link>
              ) : null}
              {project.liveUrl ? (
                <Link
                  href={project.liveUrl}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live
                </Link>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function Footer({ view }: TemplateProps) {
  return (
    <footer className="relative z-10 mt-16 border-t border-border/70">
      <div className="container mx-auto flex flex-col gap-4 px-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          {view.name}
          {view.settings.showBranding ? (
            <>
              {" · Built with "}
              <Link href="/" prefetch={false} className="underline underline-offset-4 hover:text-foreground">
                Playfolio
              </Link>
            </>
          ) : null}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {getSocials(view).map((social) => (
            <Link key={social.key} href={social.url} target="_blank" className="transition-colors hover:text-foreground">
              {social.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
