import { readableOn } from "@/lib/color";
import type { PortfolioView } from "@/lib/portfolio-view";
import { siteUrl } from "@/lib/site";
import { SOCIALS } from "@/lib/socials";
import { getPalette, resolveTemplate } from "@/lib/templates";
import { isHttpUrl, parseSettings, type Backup } from "@/lib/validation";
import type { PortfolioRecord, ProjectRecord, UserRecord } from "@/types/db";

function socials(view: PortfolioView) {
  return SOCIALS.filter((social) => view.links[social.key]).map((social) => ({
    label: social.label,
    url: view.links[social.key]
  }));
}

/** https://jsonresume.org/schema */
export function toJsonResume(view: PortfolioView) {
  return {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: view.name,
      label: view.headline,
      image: view.avatarUrl,
      ...(view.email ? { email: view.email } : {}),
      url: `${siteUrl}/${view.username}`,
      summary: view.showAbout ? view.bio : "",
      location: { address: view.location },
      profiles: socials(view).map((social) => ({ network: social.label, username: "", url: social.url }))
    },
    // Dates are free text here ("Spring 2024"), and JSON Resume only accepts ISO dates.
    work: view.experience.map((item) => ({
      name: item.company,
      position: item.role,
      location: item.location,
      ...(item.url ? { url: item.url } : {}),
      ...isoDate("startDate", item.start),
      ...isoDate("endDate", item.end),
      summary: item.summary
    })),
    education: view.education.map((item) => ({
      institution: item.school,
      studyType: item.degree,
      ...isoDate("startDate", item.start),
      ...isoDate("endDate", item.end)
    })),
    certificates: view.certifications.map((item) => ({
      name: item.name,
      issuer: item.issuer,
      ...isoDate("date", item.date),
      ...(item.url ? { url: item.url } : {})
    })),
    skills: view.skills.map((name) => ({ name })),
    projects: view.projects.map((project) => ({
      name: project.title,
      description: project.description,
      keywords: project.tech,
      ...(project.liveUrl || project.githubUrl ? { url: project.liveUrl || project.githubUrl } : {})
    })),
    references: view.testimonials.map((item) => ({ name: item.author, reference: item.quote }))
  };
}

function isoDate(key: string, value: string) {
  return /^\d{4}(-\d{2}(-\d{2})?)?$/.test(value) ? { [key]: value } : {};
}

function escapeMarkdown(value: string) {
  return value.replace(/([\\`*_[\]<>|])/g, "\\$1").replace(/\s*\n\s*/g, " ");
}

/** README for the owner's GitHub profile repository (username/username). */
export function toReadme(view: PortfolioView) {
  const md = escapeMarkdown;
  const lines = [`# ${md(view.name)}`, ""];

  if (view.headline) lines.push(`**${md(view.headline)}**`, "");
  if (view.showAbout && view.bio) lines.push(md(view.bio), "");
  lines.push(`[View my portfolio](${siteUrl}/${view.username})`, "");
  if (view.skills.length > 0) lines.push("## Skills", "", view.skills.map(md).join(" · "), "");

  if (view.projects.length > 0) {
    lines.push("## Projects", "");
    for (const project of view.projects.slice(0, 6)) {
      const url = project.liveUrl || project.githubUrl;
      const title = url ? `[${md(project.title)}](<${url}>)` : md(project.title);
      lines.push(`- **${title}**${project.description ? `: ${md(project.description)}` : ""}`);
    }
    lines.push("");
  }

  const links = socials(view);
  if (links.length > 0) {
    lines.push("## Find me", "", links.map((link) => `[${link.label}](<${link.url}>)`).join(" · "), "");
  }
  return lines.join("\n");
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** One self-contained page with no scripts, for GitHub Pages or any static host. */
export function toStaticHtml(view: PortfolioView) {
  const e = escapeHtml;
  const palette = getPalette(view.paletteId);
  const accent = view.accent || palette.accent;
  const anchor = (url: string, label: string) =>
    isHttpUrl(url) ? `<a href="${e(url)}">${e(label)}</a>` : e(label);
  const meta = (...parts: string[]) => {
    const text = parts.filter(Boolean).join(" · ");
    return text ? `<p class="meta">${e(text)}</p>` : "";
  };
  const paragraph = (text: string) => (text ? `<p>${e(text).replaceAll("\n", "<br>")}</p>` : "");
  const section = (title: string, items: string[]) =>
    items.length > 0 ? `<section><h2>${title}</h2>${items.join("\n")}</section>` : "";
  const dates = (item: { start: string; end: string }) => [item.start, item.end].filter(Boolean).join(" – ");

  const sections: Record<string, string> = {
    about: view.showAbout ? section("About", view.bio ? [paragraph(view.bio)] : []) : "",
    projects: section(
      "Projects",
      view.projects.map(
        (project) => `<article>${
          project.imageUrl ? `<img src="${e(project.imageUrl)}" alt="" loading="lazy">` : ""
        }<h3>${anchor(project.liveUrl || project.githubUrl, project.title)}</h3>${paragraph(project.description)}${meta(...project.tech)}${
          project.liveUrl && project.githubUrl ? `<p>${anchor(project.githubUrl, "Source code")}</p>` : ""
        }</article>`
      )
    ),
    experience: section(
      "Experience",
      view.experience.map(
        (item) => `<article><h3>${e(item.role)}, ${anchor(item.url, item.company)}</h3>${meta(dates(item), item.location)}${paragraph(item.summary)}</article>`
      )
    ),
    skills: section("Skills", view.skills.length > 0 ? [`<ul class="tags">${view.skills.map((skill) => `<li>${e(skill)}</li>`).join("")}</ul>`] : []),
    education: section(
      "Education",
      view.education.map((item) => `<article><h3>${e(item.school)}</h3>${meta(item.degree, dates(item))}${paragraph(item.summary)}</article>`)
    ),
    certifications: section(
      "Certifications",
      view.certifications.map((item) => `<article><h3>${anchor(item.url, item.name)}</h3>${meta(item.issuer, item.date)}</article>`)
    ),
    testimonials: section(
      "Testimonials",
      view.testimonials.map((item) => `<blockquote>${paragraph(item.quote)}<footer>${e([item.author, item.title].filter(Boolean).join(", "))}</footer></blockquote>`)
    ),
    resume: isHttpUrl(view.resumeUrl) ? section("Resume", [`<p>${anchor(view.resumeUrl, "Open my resume")}</p>`]) : "",
    contact: view.showContact
      ? section("Contact", [
          `<p class="links">${[
            ...(view.email ? [`<a href="mailto:${e(view.email)}">${e(view.email)}</a>`] : []),
            ...socials(view).map((social) => anchor(social.url, social.label))
          ].join(" ")}</p>`
        ])
      : ""
  };

  const colors = (mode: "light" | "dark") =>
    `--bg:${palette[mode].background};--surface:${palette[mode].surface};--fg:${palette[mode].foreground}`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(view.settings.seoTitle || view.name)}</title>
<meta name="description" content="${e((view.settings.seoDescription || view.headline || view.bio).slice(0, 180))}">
<style>
:root{color-scheme:light dark;${colors("light")};--accent:${accent}}
@media (prefers-color-scheme:dark){:root{${colors("dark")}}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.65 system-ui,sans-serif}
main{max-width:760px;margin:auto;padding:72px 20px}
h1{font-size:clamp(2.2rem,8vw,3.8rem);line-height:1.05;margin:0}
h2{margin:56px 0 18px;padding-bottom:8px;border-bottom:3px solid var(--accent)}
h3{margin:0 0 4px}article{margin-bottom:28px}p{margin:.4em 0}
a{color:inherit;text-decoration-color:var(--accent);text-decoration-thickness:2px;text-underline-offset:4px}
img{display:block;width:100%;border-radius:8px;margin-bottom:14px}
.lead{font-size:1.25rem}.meta{opacity:.7;font-size:.9rem}
.tags{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}
.tags li{background:var(--accent);color:${readableOn(accent)};padding:3px 12px;border-radius:4px;font-size:.9rem}
.links a{display:inline-block;margin-right:18px}
blockquote{margin:0 0 24px;padding-left:18px;border-left:3px solid var(--accent)}
</style>
</head>
<body>
<main>
<header><h1>${e(view.name)}</h1>${view.headline ? `<p class="lead">${e(view.headline)}</p>` : ""}${meta(view.location, view.settings.availability)}</header>
${view.settings.order.map((key) => sections[key]).filter(Boolean).join("\n")}
</main>
</body>
</html>
`;
}

/** Everything the owner entered, in the shape restoreBackupAction accepts. */
export function toBackup(
  user: UserRecord,
  portfolio: PortfolioRecord | null,
  projects: ProjectRecord[]
): Backup {
  return {
    version: 1,
    profile: {
      name: user.name,
      headline: user.headline ?? "",
      email: user.email ?? "",
      bio: user.bio ?? "",
      location: user.location ?? "",
      skills: user.skills ?? [],
      links: user.links ?? {}
    },
    background: {
      experience: user.experience ?? [],
      education: user.education ?? [],
      certifications: user.certifications ?? [],
      testimonials: user.testimonials ?? []
    },
    projects: projects.map((project) => ({
      title: project.title,
      description: project.description ?? "",
      github_url: project.github_url ?? "",
      live_url: project.live_url ?? "",
      image_url: project.image_url ?? "",
      tech_stack: project.tech_stack ?? [],
      is_featured: project.is_featured,
      is_hidden: project.is_hidden
    })),
    appearance: {
      template: resolveTemplate(portfolio?.template, portfolio?.theme),
      palette: getPalette(portfolio?.theme).id,
      accent: portfolio?.accent ?? ""
    },
    settings: parseSettings(portfolio?.settings)
  };
}
