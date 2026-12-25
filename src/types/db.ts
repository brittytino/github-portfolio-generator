export type ExperienceItem = {
  role: string;
  company: string;
  start: string;
  end: string;
  location: string;
  url: string;
  summary: string;
};

export type EducationItem = {
  school: string;
  degree: string;
  start: string;
  end: string;
  summary: string;
};

export type CertificationItem = {
  name: string;
  issuer: string;
  date: string;
  url: string;
};

export type TestimonialItem = {
  quote: string;
  author: string;
  title: string;
};

export type UserRecord = {
  id: string;
  github_id: string;
  username: string;
  name: string;
  headline: string | null;
  bio: string | null;
  avatar_url: string;
  email: string | null;
  location: string | null;
  skills: string[];
  links: Record<string, string>;
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  testimonials: TestimonialItem[];
  created_at: string;
};

export type PortfolioRecord = {
  id: string;
  user_id: string;
  /** Color palette id. Named `theme` for backwards compatibility. */
  theme: string;
  /** Layout id. Null means "the palette's original layout". */
  template: string | null;
  accent: string | null;
  settings: unknown;
  is_published: boolean;
  updated_at: string;
};

export type ProjectRecord = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  github_url: string | null;
  live_url: string | null;
  image_url: string | null;
  tech_stack: string[];
  stars: number;
  is_featured: boolean;
  is_hidden: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type MessageRecord = {
  id: string;
  user_id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  body: string;
  is_read: boolean;
  created_at: string;
};
