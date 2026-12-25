import Link from "next/link";
import { FileDown } from "lucide-react";

import {
  AboutSection,
  Avatar,
  CertificationsSection,
  ContactSection,
  EducationSection,
  ExperienceSection,
  Flow,
  getSocials,
  HeroMeta,
  ProjectsGrid,
  ProjectsList,
  ResumeSection,
  SkillsSection,
  TestimonialsSection,
  type TemplateProps
} from "@/components/portfolio/sections";
import { SocialIcon } from "@/components/portfolio/social-icon";
import { TechPill } from "@/components/portfolio/tech-pill";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

function sharedBlocks({ view }: TemplateProps) {
  return {
    experience: <ExperienceSection view={view} />,
    skills: <SkillsSection skills={view.skills} />,
    about: <AboutSection view={view} />,
    education: <EducationSection view={view} />,
    certifications: <CertificationsSection view={view} />,
    testimonials: <TestimonialsSection view={view} />,
    resume: <ResumeSection resumeUrl={view.resumeUrl} />,
    contact: <ContactSection view={view} />
  };
}

export function CinematicTemplate({ view }: TemplateProps) {
  return (
    <div className="container relative z-10 mx-auto flex max-w-4xl flex-col items-center space-y-16 px-4 pb-24 pt-12 text-center lg:space-y-24 [&_h2]:text-center [&_h3]:text-center [&_p]:text-center [&_section]:w-full [&_div.flex-wrap]:justify-center [&_.glass]:bg-surface/5 [&_.glass]:backdrop-blur-2xl [&_.glass]:border-white/10 dark:[&_.glass]:border-white/5">
      <section className="glass w-full rounded-full border border-border px-8 py-16 md:py-24 lg:py-32">
        <p className="mx-auto inline-flex items-center rounded-full border border-white/20 bg-foreground/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.3em] text-primary backdrop-blur-md">
          Cinematic Portfolio
        </p>
        <h1 className="mt-8 font-heading text-5xl font-extrabold tracking-tighter md:text-7xl lg:text-8xl">{view.name}</h1>
        <HeroMeta view={view} className="justify-center" />
        {view.bio ? <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted md:text-2xl">{view.bio}</p> : null}
      </section>

      <Flow view={view} blocks={{ ...sharedBlocks({ view }), projects: <ProjectsGrid projects={view.projects} /> }} />
    </div>
  );
}

export function SwipeTemplate({ view }: TemplateProps) {
  return (
    <div className="container relative z-10 mx-auto max-w-6xl space-y-12 px-4 pb-16 pt-8 lg:space-y-16">
      <section className="glass rounded-[2rem] border border-border/80 bg-surface/70 p-8 text-center md:p-12 lg:p-20 shadow-sm z-20 relative flex flex-col items-center">
        <p className="inline-flex rounded-full border border-border/50 bg-background/50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-primary shadow-sm">
          Bento Portfolio
        </p>
        <h1 className="mt-8 font-heading text-5xl font-bold tracking-tight md:text-6xl lg:text-7xl">{view.name}</h1>
        <HeroMeta view={view} className="justify-center" />
        {view.bio ? <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted md:text-xl lg:text-2xl">{view.bio}</p> : null}
      </section>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <div className="md:col-span-2 space-y-8">
          <ProjectsGrid projects={view.projects} />
        </div>
        <div className="space-y-8 flex flex-col">
          <AboutSection view={view} />
          <SkillsSection skills={view.skills} />
        </div>
      </div>

      <Flow
        view={view}
        blocks={{ ...sharedBlocks({ view }), skills: null, about: null }}
      />
    </div>
  );
}

export function EditorialTemplate({ view }: TemplateProps) {
  return (
    <div className="container relative z-10 mx-auto max-w-6xl space-y-12 lg:space-y-16 px-4 pb-20 pt-10 [&_.font-heading]:font-serif [&_h1]:font-serif [&_h2]:font-serif [&_h3]:font-serif [&_.glass]:bg-transparent [&_.glass]:border-none [&_.glass]:shadow-none [&_.glass]:px-0 [&_section]:border-t [&_section]:border-border/60 [&_section]:pt-12 [&_section>div]:bg-transparent [&_section>div]:border-none [&_section>div]:shadow-none [&_section>div]:px-0 [&_section>div]:py-4 [&_a.group]:border-none [&_a.group]:bg-transparent [&_a.group]:p-0">
      <section className="grid gap-12 border-none pt-0 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col justify-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary/80">Editorial Digest</p>
          <h1 className="mt-6 text-5xl font-bold leading-tight tracking-[0.02em] md:text-7xl lg:text-8xl">{view.name}</h1>
        <HeroMeta view={view} />
          {view.bio ? <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-2xl font-light">{view.bio}</p> : null}
        </div>

        {view.skills.length > 0 ? (
          <div className="flex flex-col justify-center border-l-2 border-border/40 pl-8 lg:pl-12">
            <h3 className="text-xl font-bold uppercase tracking-wider text-foreground/90">Skill Highlights</h3>
            <div className="mt-8 flex flex-wrap gap-3">
              {view.skills.map((skill) => (
                <TechPill key={skill} tech={skill} className="rounded-none border border-border/60 bg-transparent py-1.5 font-mono text-xs uppercase" />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <Flow
        view={view}
        blocks={{
          ...sharedBlocks({ view }),
          skills: null,
          projects: <ProjectsGrid projects={view.projects} />
        }}
      />
    </div>
  );
}

export function ExecutiveTemplate({ view }: TemplateProps) {
  return (
    <div className="container relative z-10 mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-10 lg:grid-cols-[300px_1fr] lg:gap-14 [&_.glass]:shadow-none [&_.glass]:rounded-sm [&_.glass]:border-foreground/10 [&_.glass]:bg-background/80 [&_.rounded-2xl]:rounded-md [&_.rounded-3xl]:rounded-md [&_.rounded-full]:rounded-sm [&_a.rounded-full]:rounded-md [&_div.rounded-2xl]:rounded-md [&_div.rounded-3xl]:rounded-md [&_div.rounded-full]:rounded-md [&_img.rounded-full]:rounded-md [&_svg.text-primary]:text-foreground [&_.text-primary]:text-foreground">
      <aside className="space-y-6 lg:sticky lg:top-28 lg:h-fit">
        <Card className="glass border-border/80 bg-surface/30 p-8 shadow-none">
          <div className="flex flex-col gap-5">
            <Avatar view={view} className="h-20 w-20 shrink-0 rounded-md border border-border/80 grayscale" />
            <div>
              <h1 className="font-heading text-xl font-bold tracking-tight">{view.name}</h1>
              <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-muted-foreground">@{view.username}</p>
            </div>
            <HeroMeta view={view} className="mt-0" />
          </div>
          {view.bio ? <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{view.bio}</p> : null}
        </Card>

        {view.skills.length > 0 ? (
          <div className="rounded-md border border-border/60 bg-surface/20 p-4">
            <SkillsSection skills={view.skills} />
          </div>
        ) : null}
      </aside>

      <div className="space-y-12 lg:space-y-16">
        <Flow
          view={view}
          blocks={{
            ...sharedBlocks({ view }),
            skills: null,
            projects: <ProjectsList projects={view.projects} />
          }}
        />
      </div>
    </div>
  );
}

export function MonolithTemplate({ view }: TemplateProps) {
  return (
    <div className="container relative z-10 mx-auto max-w-5xl space-y-16 px-4 pb-24 pt-12 [&_.glass]:rounded-none [&_.rounded-2xl]:rounded-none [&_.rounded-3xl]:rounded-none [&_.rounded-full]:rounded-none [&_.glass]:border-2 [&_.glass]:border-foreground/80 [&_.glass]:bg-background [&_.glass]:shadow-[6px_6px_0_0_rgba(0,0,0,0.2)] dark:[&_.glass]:shadow-[6px_6px_0_0_rgba(255,255,255,0.15)] [&_h1]:uppercase [&_h2]:uppercase [&_h3]:uppercase [&_h1]:tracking-tighter [&_section]:border-none [&_section>div]:border-2 [&_section>div]:border-foreground/80 [&_section>div]:shadow-[4px_4px_0_0_rgba(0,0,0,0.2)] dark:[&_section>div]:shadow-[4px_4px_0_0_rgba(255,255,255,0.15)] [&_a.rounded-full]:rounded-none [&_div.rounded-2xl]:rounded-none [&_div.rounded-3xl]:rounded-none [&_div.rounded-full]:rounded-none">
      <section className="glass border-2 bg-background p-12 md:p-16 lg:p-20">
        <p className="inline-block bg-foreground px-3 py-1 text-xs font-bold uppercase tracking-widest text-background">Monolith</p>
        <h1 className="mt-8 font-heading text-6xl font-black leading-none md:text-8xl lg:text-[7rem]">{view.name}</h1>
        <HeroMeta view={view} />
        {view.bio ? <p className="mt-8 max-w-3xl text-xl font-medium leading-relaxed text-foreground md:text-2xl">{view.bio}</p> : null}
      </section>

      <div className="border-l border-border/40 pl-6 md:pl-10 ml-4 md:ml-8 mt-12 md:mt-16">
        <div className="relative space-y-12 md:space-y-16">
          <div className="absolute left-[-1.95rem] top-1 h-3.5 w-3.5 border-[3px] border-primary bg-background md:left-[-2.95rem]" />
          <Flow
            view={view}
            blocks={{ ...sharedBlocks({ view }), projects: <ProjectsList projects={view.projects} /> }}
          />
        </div>
      </div>
    </div>
  );
}

export function AtelierTemplate({ view }: TemplateProps) {
  return (
    <div className="container relative z-10 mx-auto max-w-6xl space-y-12 px-4 pb-20 pt-10 lg:space-y-20 [&_.glass]:rounded-[3rem] [&_.glass]:border-primary/10 [&_.glass]:bg-surface/50 [&_.glass]:shadow-[0_8px_30px_rgba(var(--primary),0.04)] [&_div.rounded-2xl]:rounded-[2rem] [&_div.rounded-3xl]:rounded-[2.5rem] [&_h1]:font-light [&_h1]:tracking-wide [&_h2]:font-medium [&_table]:rounded-[2rem] [&_a.rounded-full]:rounded-full [&_img]:rounded-full">
      <section className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="glass flex flex-col justify-center border p-10 md:p-14 lg:p-20">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary/80">Atelier Studio</p>
          <h1 className="mt-6 font-heading text-5xl leading-[1.1] md:text-7xl lg:text-[5.5rem]">{view.name}</h1>
        <HeroMeta view={view} />
          {view.bio ? <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-2xl font-light">{view.bio}</p> : null}
          <div className="mt-10 flex flex-wrap gap-4">
            <Badge variant="secondary" className="rounded-full bg-primary/5 px-6 py-2.5 text-sm font-medium text-primary hover:bg-primary/10">@{view.username}</Badge>
            {view.location ? <Badge variant="secondary" className="rounded-full bg-primary/5 px-6 py-2.5 text-sm font-medium text-primary hover:bg-primary/10">{view.location}</Badge> : null}
          </div>
        </div>

        <Card className="glass flex flex-col items-center justify-center space-y-6 border p-10 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Links</p>
          {getSocials(view).map((social) => (
            <Link
              key={social.key}
              href={social.url}
              target="_blank"
              className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
            >
              <SocialIcon name={social.key} className="h-4 w-4 text-primary" />
              {social.label}
            </Link>
          ))}
          {view.resumeUrl ? (
            <Link href={view.resumeUrl} target="_blank" className="inline-flex items-center gap-2 text-sm text-primary transition-colors hover:text-primary/80">
              <FileDown className="h-4 w-4" />
              Resume
            </Link>
          ) : null}
        </Card>
      </section>

      <Flow
        view={view}
        blocks={{
          ...sharedBlocks({ view }),
          resume: null,
          projects: <ProjectsGrid projects={view.projects} />
        }}
      />
    </div>
  );
}
