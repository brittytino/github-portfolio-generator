import { NextResponse } from "next/server";

import { sql } from "@/lib/db";
import { TEMPLATES } from "@/lib/templates";
import { siteUrl } from "@/lib/site";

// Built per request: a build-time copy would never list newly published portfolios.
export const dynamic = "force-dynamic";

type PublishedPortfolioRow = {
  username: string;
  updated_at: string;
};


export async function GET() {
  const staticUrls = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily",
      priority: "1.0"
    },
    ...["/templates", ...TEMPLATES.map((template) => `/templates/${template.id}`)].map((path) => ({
      url: `${siteUrl}${path}`,
      lastModified: new Date().toISOString(),
      changeFrequency: "monthly",
      priority: "0.6"
    }))
  ];

  let publishedUrls: Array<{
    url: string;
    lastModified: string;
    changeFrequency: string;
    priority: string;
  }> = [];

  try {
    const rows = await sql<PublishedPortfolioRow>`
      select users.username, portfolios.updated_at
      from portfolios
      inner join users on users.id = portfolios.user_id
      where portfolios.is_published = true
      order by portfolios.updated_at desc
    `;

    publishedUrls = rows.map((row) => ({
      url: `${siteUrl}/${row.username}`,
      lastModified: new Date(row.updated_at).toISOString(),
      changeFrequency: "weekly",
      priority: "0.8"
    }));
  } catch (error) {
    console.error("[sitemap] Could not list portfolios", error);
    publishedUrls = [];
  }

  const allUrls = [...staticUrls, ...publishedUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls
    .map(
      (entry) =>
        `  <url>\n    <loc>${entry.url}</loc>\n    <lastmod>${entry.lastModified}</lastmod>\n    <changefreq>${entry.changeFrequency}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    )
    .join("\n")}\n</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600"
    }
  });
}
