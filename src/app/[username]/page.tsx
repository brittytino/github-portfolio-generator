import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicPortfolioTemplate } from "@/components/portfolio/public-portfolio-template";
import { ViewTracker } from "@/components/portfolio/view-tracker";
import { isHexColor } from "@/lib/color";
import { getOwnerView, getPublishedView } from "@/lib/published";
import { isPaletteId, isTemplateId } from "@/lib/templates";

type PageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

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
    `Developer portfolio of ${view.name}, built with BYOP.`;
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

export default async function PublicPortfolioPage({ params, searchParams }: PageProps) {
  const { username } = await params;
  const query = await searchParams;

  if (query.preview !== "true") {
    const published = await getPublishedView(username);
    if (published) {
      return (
        <>
          <ViewTracker username={published.username} />
          <PublicPortfolioTemplate view={published} />
        </>
      );
    }
  }

  const owner = await getOwnerView(username);
  if (!owner) {
    // Someone else opened a preview link: show the live page if there is one.
    const published = await getPublishedView(username);
    if (!published) notFound();
    return <PublicPortfolioTemplate view={published} />;
  }

  // Lets the owner try a design on their own data before saving it.
  const view = { ...owner.view };
  if (isTemplateId(query.template)) view.template = query.template;
  if (isPaletteId(query.palette)) view.paletteId = query.palette;
  if (typeof query.accent === "string") view.accent = isHexColor(query.accent) ? query.accent : "";

  return (
    <PublicPortfolioTemplate
      view={view}
      notice={
        query.embed === "true"
          ? undefined
          : owner.isPublished
            ? "Preview. Only you can see this version."
            : "This portfolio is a draft. Only you can see this preview."
      }
    />
  );
}
