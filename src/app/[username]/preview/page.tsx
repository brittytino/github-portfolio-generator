import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PublicPortfolioTemplate } from "@/components/portfolio/public-portfolio-template";
import { isHexColor } from "@/lib/color";
import { getOwnerView } from "@/lib/published";
import { isPaletteId, isTemplateId } from "@/lib/templates";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

type PageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** The owner's current data, optionally in a design they have not saved yet. */
export default async function PreviewPage({ params, searchParams }: PageProps) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const owner = await getOwnerView(username);
  if (!owner) redirect(`/${username}`);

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
