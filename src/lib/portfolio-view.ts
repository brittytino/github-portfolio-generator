import { isHexColor } from "@/lib/color";
import { getPalette, resolveTemplate, type TemplateId } from "@/lib/templates";
import {
  backgroundSchema,
  isHttpUrl,
  parseSettings,
  type PortfolioSettings,
  type SectionKey
} from "@/lib/validation";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioRecord,
  ProjectRecord,
  TestimonialItem,
  UserRecord
} from "@/types/db";

export type ProjectView = {
  id: string;
  title: string;
  description: string;
  githubUrl: string;
  liveUrl: string;
  imageUrl: string;
  tech: string[];
  stars: number;
  featured: boolean;
};

/**
 * The only shape templates, exports and metadata read. Hidden sections are already
 * emptied here, so no renderer can leak something the owner switched off.
 */
export type PortfolioView = {
  username: string;
  name: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  location: string;
  email: string;
  links: Record<string, string>;
  resumeUrl: string;
  skills: string[];
  projects: ProjectView[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  testimonials: TestimonialItem[];
  showAbout: boolean;
  showContact: boolean;
  showRecommendations: boolean;
  template: TemplateId;
  paletteId: string;
  accent: string;
  settings: PortfolioSettings & { order: SectionKey[] };
};

type Source = {
  user: UserRecord;
  portfolio: PortfolioRecord | null;
  projects: ProjectRecord[];
};

function strings(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.trim() !== "")
    : [];
}

function safeUrl(value: unknown) {
  return typeof value === "string" && isHttpUrl(value) ? value : "";
}

function list<K extends "experience" | "education" | "certifications" | "testimonials">(
  key: K,
  value: unknown
) {
  const parsed = backgroundSchema.shape[key].safeParse(value ?? []);
  return (parsed.success ? parsed.data : []) as UserRecord[K];
}

export function buildPortfolioView({ user, portfolio, projects }: Source): PortfolioView {
  const settings = parseSettings(portfolio?.settings);
  const hidden = new Set(settings.hidden);
  const show = (key: SectionKey) => !hidden.has(key);

  const links: Record<string, string> = {};
  for (const [key, value] of Object.entries(user.links ?? {})) {
    const url = safeUrl(value);
    if (url) {
      links[key] = url;
    }
  }
  links.github ||= `https://github.com/${user.username}`;

  const { resume = "", ...socialLinks } = links;
  const generatedResume = settings.generatedResume ? `/${user.username}/resume` : "";

  return {
    username: user.username,
    name: user.name || user.username,
    headline: user.headline ?? "",
    bio: user.bio ?? "",
    avatarUrl: safeUrl(user.avatar_url),
    location: user.location ?? "",
    email: settings.showEmail ? (user.email ?? "") : "",
    links: socialLinks,
    resumeUrl: show("resume") ? resume || generatedResume : "",
    skills: show("skills") ? strings(user.skills) : [],
    projects: show("projects")
      ? projects
          .filter((project) => !project.is_hidden)
          .map((project) => ({
            id: project.id,
            title: project.title,
            description: project.description ?? "",
            githubUrl: safeUrl(project.github_url),
            liveUrl: safeUrl(project.live_url),
            imageUrl: safeUrl(project.image_url),
            tech: strings(project.tech_stack),
            stars: project.stars ?? 0,
            featured: Boolean(project.is_featured)
          }))
      : [],
    experience: show("experience") ? list("experience", user.experience) : [],
    education: show("education") ? list("education", user.education) : [],
    certifications: show("certifications") ? list("certifications", user.certifications) : [],
    testimonials: show("testimonials") ? list("testimonials", user.testimonials) : [],
    showAbout: show("about"),
    showContact: show("contact"),
    showRecommendations: show("testimonials"),
    template: resolveTemplate(portfolio?.template, portfolio?.theme),
    paletteId: getPalette(portfolio?.theme).id,
    accent: isHexColor(portfolio?.accent) ? portfolio.accent : "",
    settings
  };
}

export type Requirement = { label: string; done: boolean; href: string; required: boolean };

/** One definition of "ready to publish", shared by the checklist and the publish action. */
export function getChecklist(user: UserRecord, projects: ProjectRecord[]): Requirement[] {
  const links = user.links ?? {};
  const hasLink = Object.entries(links).some(([key, value]) => key !== "resume" && Boolean(value));

  return [
    { label: "Bio with at least 40 characters", done: (user.bio ?? "").trim().length >= 40, href: "/dashboard/profile", required: true },
    { label: "At least 3 skills", done: (user.skills ?? []).length >= 3, href: "/dashboard/profile", required: true },
    { label: "At least 1 visible project", done: projects.some((project) => !project.is_hidden), href: "/dashboard/projects", required: true },
    { label: "At least one public profile link", done: hasLink, href: "/dashboard/profile", required: true },
    { label: "Headline", done: Boolean(user.headline), href: "/dashboard/profile", required: false },
    { label: "Public email", done: Boolean(user.email), href: "/dashboard/profile", required: false },
    { label: "Experience or education", done: (user.experience ?? []).length + (user.education ?? []).length > 0, href: "/dashboard/background", required: false },
    { label: "A featured project", done: projects.some((project) => project.is_featured), href: "/dashboard/projects", required: false }
  ];
}
