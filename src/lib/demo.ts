import type { PortfolioView } from "@/lib/portfolio-view";
import type { TemplateId } from "@/lib/templates";
import { parseSettings } from "@/lib/validation";

/** Fictional person used in the template gallery. */
export function getDemoView(template: TemplateId, paletteId: string): PortfolioView {
  return {
    username: "templates",
    name: "Amara Lindqvist",
    headline: "Backend engineer who likes small, fast services",
    bio: "I build data-heavy backends and the tools teams use to run them. Lately that means Go, Postgres and a lot of careful profiling. I write about what I learn and maintain two small open source libraries.",
    avatarUrl: "/demo/avatar.svg",
    location: "Gothenburg, Sweden",
    email: "amara@example.com",
    links: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      website: "https://example.com",
      devto: "https://dev.to"
    },
    resumeUrl: "https://example.com/resume",
    skills: ["Go", "TypeScript", "PostgreSQL", "Redis", "Docker", "GraphQL", "React", "Python"],
    projects: [
      { id: "1", title: "Tidewatch", description: "Streams harbour sensor readings into one dashboard and warns crews before the water level becomes a problem.", githubUrl: "https://github.com", liveUrl: "https://example.com", imageUrl: "/demo/tidewatch.svg", tech: ["Go", "PostgreSQL", "React"], stars: 412, featured: true },
      { id: "2", title: "Quillbox", description: "A plain-text notebook that syncs through any Git remote, so your notes stay yours.", githubUrl: "https://github.com", liveUrl: "", imageUrl: "", tech: ["TypeScript", "Node.js"], stars: 138, featured: false },
      { id: "3", title: "Parcel Atlas", description: "Route planner for bike couriers that prefers flat streets over short ones.", githubUrl: "https://github.com", liveUrl: "https://example.com", imageUrl: "/demo/parcel-atlas.svg", tech: ["Python", "Redis"], stars: 57, featured: false },
      { id: "4", title: "pgquiet", description: "Finds the Postgres indexes nobody uses and explains what dropping each one would cost.", githubUrl: "https://github.com", liveUrl: "", imageUrl: "", tech: ["Go", "PostgreSQL"], stars: 903, featured: false }
    ],
    experience: [
      { role: "Senior Backend Engineer", company: "Nordhamn Logistics", start: "2023", end: "Present", location: "Gothenburg", url: "", summary: "Lead the team behind the tracking platform. Moved the event pipeline from nightly batches to streaming." },
      { role: "Software Engineer", company: "Fjordpay", start: "2020", end: "2023", location: "Remote", url: "", summary: "Built the reconciliation service that matches bank transfers to invoices." }
    ],
    education: [
      { school: "Chalmers University of Technology", degree: "MSc Computer Science", start: "2015", end: "2020", summary: "" }
    ],
    certifications: [{ name: "Certified Kubernetes Administrator", issuer: "CNCF", date: "2024", url: "" }],
    testimonials: [
      { quote: "Amara finds the simple version of a hard problem, then writes it down so the rest of us can follow.", author: "Jonas Ek", title: "CTO, Nordhamn Logistics" }
    ],
    showAbout: true,
    showContact: true,
    showRecommendations: false,
    template,
    paletteId,
    accent: "",
    settings: parseSettings({ availability: "Open to new roles" })
  };
}
