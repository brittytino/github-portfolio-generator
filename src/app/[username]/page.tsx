import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { PublicPortfolioTemplate } from "@/components/portfolio/public-portfolio-template";
import { ViewTracker } from "@/components/portfolio/view-tracker";
import { getPublishedView, isGitHubUsername } from "@/lib/published";

type PageProps = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const view = await getPublishedView(username);

  if (!view) {
    return {
      title: "Portfolio not available",
      description: "This portfolio is private or does not exist.",
      robots: { index: false, follow: false }
    };
  }

  const title =
    view.settings.seoTitle || [view.name, view.headline || "Developer Portfolio"].join(" | ");
  const description =
    view.settings.seoDescription ||
    view.bio.slice(0, 180) ||
    `Developer portfolio of ${view.name}, built with Playfolio.`;
  const path = `/${view.username}`;

  // The share image comes from opengraph-image.tsx in this folder.
  return {
    title: { absolute: title },
    description,
    keywords: [`${view.name} portfolio`, "developer portfolio", ...view.skills.slice(0, 10)],
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: { title, description, url: path, type: "profile" },
    twitter: { card: "summary_large_image", title, description }
  };
}

/**
 * Built on the first visit, then served from the CDN. Edits refresh it at once, so the interval is
 * only a safety net. Reading cookies or the query string here would make every visit run a function.
 */
export const revalidate = 86400;
export const generateStaticParams = () => [];

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { username } = await params;
  const view = await getPublishedView(username);
  if (!view) {
    // Any other capitalization goes through the lowercase address, which edits do refresh.
    const lower = username.toLowerCase();
    if (lower !== username && isGitHubUsername(username)) redirect(`/${lower}`);
    notFound();
  }
  // Not a permanent redirect: browsers would keep it after the portfolio changes.
  if (view.username !== username) redirect(`/${view.username}`);

  return (
    <>
      <ViewTracker username={view.username} />
      <PublicPortfolioTemplate view={view} />
    </>
  );
}
