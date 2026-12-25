import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { hexToHsl, readableOn, rotateHue } from "@/lib/color";
import { toBackup, toJsonResume, toReadme, toStaticHtml } from "@/lib/exporters";
import { jsonLd } from "@/lib/json-ld";
import { buildPortfolioView, getChecklist } from "@/lib/portfolio-view";
import { getDevice, getReferrerHost, hashVisitor, isBot } from "@/lib/request";
import { DEMO_PALETTES, PALETTES, resolveTemplate, TEMPLATES } from "@/lib/templates";
import { moveItem } from "@/lib/utils";
import { backupSchema, linksSchema, parseSettings, profileSchema, projectSchema, SECTIONS } from "@/lib/validation";
import type { PortfolioRecord, ProjectRecord, UserRecord } from "@/types/db";

const user: UserRecord = {
  id: "u1", github_id: "1", username: "Ada", name: "Ada <script>alert(1)</script>", headline: "Engineer",
  bio: "I build things that keep working long after launch day.", avatar_url: "https://avatars.githubusercontent.com/u/1",
  email: "ada@example.com", location: "London", skills: ["Go", "SQL", "C"],
  links: { linkedin: "https://linkedin.com/in/ada", website: "javascript:alert(1)" },
  experience: [{ role: "Dev", company: "Acme", start: "2020-01", end: "Present", location: "", url: "", summary: "" }],
  education: [], certifications: [], testimonials: [], created_at: "2024-01-01"
};
const portfolio: PortfolioRecord = {
  id: "p1", user_id: "u1", theme: "ocean-breeze", template: null, accent: null, settings: {}, is_published: true, updated_at: "2024-01-01"
};
const project: ProjectRecord = {
  id: "x1", user_id: "u1", title: "Engine", description: "Computes", github_url: "https://github.com/ada/engine", live_url: null,
  image_url: null, tech_stack: ["Go"], stars: 3, is_featured: false, is_hidden: false, sort_order: 0, created_at: "", updated_at: ""
};
const build = (settings: unknown = {}, projects = [project]) =>
  buildPortfolioView({ user, portfolio: { ...portfolio, settings }, projects });

describe("templates", () => {
  it("keeps the original layout for portfolios saved before layouts were separate", () => {
    expect(resolveTemplate(null, "ocean-breeze")).toBe("swipe");
    expect(resolveTemplate(null, "rose-luxe")).toBe("atelier");
    expect(resolveTemplate("terminal", "rose-luxe")).toBe("terminal");
    expect(resolveTemplate("nope", "nope")).toBe("cinematic");
  });

  it("has a gallery picture for every template", () => {
    for (const { id } of TEMPLATES) expect(existsSync(`public/templates/${id}.webp`), id).toBe(true);
  });

  it("has CSS for every palette and a valid demo palette for every template", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    for (const palette of PALETTES.slice(1)) {
      // Not indented: palettes inside @layer are purged from production builds.
      expect(css).toContain(`\n.theme-${palette.id} {`);
      expect(css).toContain(`.light .theme-${palette.id}`);
    }
    for (const template of TEMPLATES) {
      expect(PALETTES.map((palette) => palette.id)).toContain(DEMO_PALETTES[template.id]);
    }
  });
});

describe("supporting colors", () => {
  it("turns the hue and wraps past 360", () => {
    expect(rotateHue("#ff0000", 200)).toBe("200 100% 50%");
    expect(rotateHue("#0000ff", 200)).toBe("80 100% 50%");
  });
});

describe("portfolio view", () => {
  it("drops unsafe links and defaults GitHub", () => {
    expect(build().links).toEqual({ linkedin: "https://linkedin.com/in/ada", github: "https://github.com/Ada" });
  });

  it("removes hidden sections, hidden projects and a private email", () => {
    const view = build({ hidden: ["experience", "skills"], showEmail: false }, [{ ...project, is_hidden: true }]);
    expect(view).toMatchObject({ experience: [], skills: [], projects: [], email: "" });
  });

  it("survives rows and settings with missing or malformed data", () => {
    const broken = { ...user, skills: null, links: null, experience: "x", education: undefined } as unknown as UserRecord;
    const view = buildPortfolioView({ user: broken, portfolio: null, projects: [] });
    expect(view).toMatchObject({ skills: [], experience: [], education: [], template: "cinematic" });
    expect(parseSettings("junk").order).toEqual([...SECTIONS]);
  });

  it("appends sections missing from a saved order", () => {
    const { order } = parseSettings({ order: ["contact", "projects"] });
    expect(order.slice(0, 2)).toEqual(["contact", "projects"]);
    expect([...order].sort()).toEqual([...SECTIONS].sort());
  });

  it("does not count a hidden project as ready to publish", () => {
    const required = (projects: ProjectRecord[]) => getChecklist(user, projects).filter((item) => item.required && !item.done);
    expect(required([project])).toHaveLength(0);
    expect(required([{ ...project, is_hidden: true }])).toHaveLength(1);
  });
});

describe("validation", () => {
  it("accepts bare domains and rejects script URLs", () => {
    expect(linksSchema.parse({ linkedin: "linkedin.com/in/ada", website: "" })).toEqual({ linkedin: "https://linkedin.com/in/ada" });
    for (const url of ["javascript:alert(1)", "data:text/html,x", "JaVaScRiPt:alert(1)"]) {
      expect(linksSchema.safeParse({ website: url }).success).toBe(false);
      expect(projectSchema.safeParse({ title: "Test", live_url: url, tech_stack: [] }).success).toBe(false);
    }
  });

  it("requires a real name and email", () => {
    expect(profileSchema.safeParse({ name: " a ", skills: [] }).success).toBe(false);
    expect(profileSchema.safeParse({ name: "Ada", email: "nope", skills: [] }).success).toBe(false);
    expect(profileSchema.safeParse({ name: "Ada", email: "", skills: [] }).success).toBe(true);
  });
});

describe("exports", () => {
  it("escapes user text in HTML and JSON-LD", () => {
    const html = toStaticHtml(build());
    expect(html).not.toContain("<script");
    expect(html).toContain("Ada &lt;script&gt;");
    expect(jsonLd({ name: "</script><script>" })).not.toContain("</script>");
  });

  it("produces a README and valid JSON Resume dates", () => {
    expect(toReadme(build())).toContain("[Engine](<https://github.com/ada/engine>)");
    const [work] = toJsonResume(build()).work;
    expect(work).toMatchObject({ startDate: "2020-01" });
    expect(work).not.toHaveProperty("endDate");
  });

  it("creates backups that can be restored", () => {
    const clean = { ...user, links: { github: "https://github.com/ada" } };
    expect(backupSchema.safeParse(JSON.parse(JSON.stringify(toBackup(clean, portfolio, [project])))).success).toBe(true);
  });
});

describe("visitor tracking", () => {
  const headers = (ip: string) => new Headers({ "x-forwarded-for": `${ip}, 10.0.0.1`, "user-agent": "Firefox" });

  it("groups a visitor within a day but not across days or addresses", () => {
    const day = new Date("2025-01-01T10:00:00Z");
    expect(hashVisitor(headers("1.1.1.1"), day)).toBe(hashVisitor(headers("1.1.1.1"), new Date("2025-01-01T20:00:00Z")));
    expect(hashVisitor(headers("1.1.1.1"), day)).not.toBe(hashVisitor(headers("1.1.1.1"), new Date("2025-01-02T10:00:00Z")));
    expect(hashVisitor(headers("1.1.1.1"), day)).not.toBe(hashVisitor(headers("2.2.2.2"), day));
  });

  it("classifies bots, devices and referrers", () => {
    expect(isBot("Googlebot/2.1")).toBe(true);
    expect(isBot("Mozilla/5.0 Firefox/130")).toBe(false);
    expect(getDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)")).toBe("Mobile");
    expect(getDevice("Mozilla/5.0 (Linux; Android 14; Tablet)")).toBe("Tablet");
    expect(getReferrerHost("https://www.google.com/search?q=x", "playfolio.dev")).toBe("google.com");
    expect(getReferrerHost("https://playfolio.dev/x", "playfolio.dev")).toBeNull();
    expect(getReferrerHost("not a url", "playfolio.dev")).toBeNull();
  });
});

describe("utilities", () => {
  it("converts colors and picks readable text", () => {
    expect(hexToHsl("#ff8800")).toBe("32 100% 50%");
    expect(hexToHsl("#ffffff")).toBe("0 0% 100%");
    expect(readableOn("#ffee00")).toBe("#000000");
    expect(readableOn("#101060")).toBe("#ffffff");
  });

  it("moves items and ignores out-of-range moves", () => {
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });
});
