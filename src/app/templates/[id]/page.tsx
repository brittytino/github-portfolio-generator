import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicPortfolioTemplate } from "@/components/portfolio/public-portfolio-template";
import { getDemoView } from "@/lib/demo";
import { DEMO_PALETTES, isPaletteId, isTemplateId, TEMPLATES } from "@/lib/templates";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ palette?: string; embed?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const template = TEMPLATES.find((item) => item.id === id);
  return {
    title: template ? `${template.name} portfolio template` : "Template not found",
    description: template?.description,
    alternates: { canonical: `/templates/${id}` }
  };
}

export default async function TemplateDemoPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { palette, embed } = await searchParams;
  if (!isTemplateId(id)) notFound();

  return (
    <PublicPortfolioTemplate
      view={getDemoView(id, isPaletteId(palette) ? palette : DEMO_PALETTES[id])}
      notice={embed === "true" ? undefined : "Sample portfolio with fictional details."}
    />
  );
}
