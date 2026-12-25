import { z } from "zod";

import { isHexColor } from "@/lib/color";
import { LINK_KEYS } from "@/lib/socials";
import { isPaletteId, isTemplateId } from "@/lib/templates";

/** Only http(s): blocks `javascript:` and `data:` URLs from reaching an href. */
export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Adds https:// when someone types "linkedin.com/in/me". */
export function normalizeUrl(value: unknown) {
  const text = String(value ?? "").trim();
  if (!text || /^[a-z][a-z0-9+.-]*:/i.test(text)) {
    return text;
  }
  return `https://${text}`;
}

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const optionalText = (max: number) => text(max).default("");
const optionalUrl = z
  .preprocess(normalizeUrl, text(500).refine((value) => !value || isHttpUrl(value), "Enter a valid web address"));

export const linksSchema = z
  .partialRecord(z.enum(LINK_KEYS), optionalUrl)
  .default({})
  .transform(
    (links) =>
      Object.fromEntries(Object.entries(links).filter(([, value]) => value)) as Record<string, string>
  );

export const profileSchema = z.object({
  name: text(80).min(2, "Name needs at least 2 characters"),
  headline: optionalText(120),
  email: z.union([z.literal(""), z.email("Enter a valid email address").max(120)]).default(""),
  bio: optionalText(1000),
  location: optionalText(80),
  skills: z.array(text(40).min(1)).max(60, "Add up to 60 skills"),
  links: linksSchema
});

export const projectSchema = z.object({
  id: z.uuid().optional(),
  title: text(100).min(2, "Title needs at least 2 characters"),
  description: optionalText(1000),
  github_url: optionalUrl,
  live_url: optionalUrl,
  image_url: optionalUrl,
  tech_stack: z.array(text(30).min(1)).max(20, "Add up to 20 technologies"),
  is_featured: z.boolean().default(false),
  is_hidden: z.boolean().default(false)
});

export const experienceSchema = z.object({
  role: text(100).min(1, "Role is required"),
  company: text(100).min(1, "Company is required"),
  start: optionalText(30),
  end: optionalText(30),
  location: optionalText(80),
  url: optionalUrl.default(""),
  summary: optionalText(1000)
});

export const educationSchema = z.object({
  school: text(120).min(1, "School is required"),
  degree: optionalText(120),
  start: optionalText(30),
  end: optionalText(30),
  summary: optionalText(500)
});

export const certificationSchema = z.object({
  name: text(120).min(1, "Name is required"),
  issuer: optionalText(120),
  date: optionalText(30),
  url: optionalUrl.default("")
});

export const testimonialSchema = z.object({
  quote: text(600).min(1, "Quote is required"),
  author: text(80).min(1, "Author is required"),
  title: optionalText(120)
});

export const backgroundSchema = z.object({
  experience: z.array(experienceSchema).max(20).default([]),
  education: z.array(educationSchema).max(10).default([]),
  certifications: z.array(certificationSchema).max(30).default([]),
  testimonials: z.array(testimonialSchema).max(12).default([])
});

export const SECTIONS = [
  "projects",
  "experience",
  "skills",
  "about",
  "education",
  "certifications",
  "testimonials",
  "resume",
  "contact"
] as const;

export type SectionKey = (typeof SECTIONS)[number];

export const FONTS = ["default", "serif", "mono", "rounded"] as const;

export const settingsSchema = z.object({
  order: z.array(z.enum(SECTIONS)).default([]),
  hidden: z.array(z.enum(SECTIONS)).default([]),
  font: z.enum(FONTS).default("default"),
  availability: optionalText(60),
  showEmail: z.boolean().default(true),
  showBranding: z.boolean().default(true),
  generatedResume: z.boolean().default(false),
  seoTitle: optionalText(70),
  seoDescription: optionalText(180)
});

export type PortfolioSettings = z.infer<typeof settingsSchema>;

/** Never throws: a malformed or empty stored value becomes the defaults. */
export function parseSettings(value: unknown): PortfolioSettings & { order: SectionKey[] } {
  const parsed = settingsSchema.safeParse(value ?? {});
  const settings = parsed.success ? parsed.data : settingsSchema.parse({});
  // Sections added in later releases are appended to a saved order.
  const order = [...new Set([...settings.order, ...SECTIONS])];
  return { ...settings, order };
}

export const appearanceSchema = z.object({
  template: z.string().refine(isTemplateId, "Unknown template"),
  palette: z.string().refine(isPaletteId, "Unknown palette"),
  accent: z.string().refine((value) => value === "" || isHexColor(value), "Use a color like #ff8800")
});

export const contactSchema = z.object({
  name: text(80).min(2),
  email: z.email().max(120),
  subject: text(120).min(2),
  message: text(2000).min(10)
});

export const backupSchema = z.object({
  version: z.literal(1),
  profile: profileSchema,
  background: backgroundSchema,
  projects: z.array(projectSchema.omit({ id: true })).max(100),
  appearance: appearanceSchema,
  settings: settingsSchema
});

export type Backup = z.infer<typeof backupSchema>;

/** First human-readable problem, prefixed with the field it belongs to. */
export function firstIssue(error: z.ZodError) {
  const issue = error.issues[0];
  if (!issue) {
    return "Invalid data";
  }
  const field = issue.path.filter((part) => typeof part === "string").join(" ").replaceAll("_", " ");
  return field ? `${field}: ${issue.message}` : issue.message;
}
