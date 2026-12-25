import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicPortfolioTemplate } from "@/components/portfolio/public-portfolio-template";
import { getDemoView } from "@/lib/demo";
import { DEMO_PALETTES, isTemplateId, TEMPLATES } from "@/lib/templates";

type PageProps = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => TEMPLATES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const template = TEMPLATES.find((item) => item.id === id);
  return {
    title: template ? `${template.name} portfolio template` : "Template not found",
    description: template?.description,
    alternates: { canonical: `/templates/${id}` }
  };
}

export default async function TemplateDemoPage({ params }: PageProps) {
  const { id } = await params;
  if (!isTemplateId(id)) notFound();

  return (
    <PublicPortfolioTemplate
      view={getDemoView(id, DEMO_PALETTES[id])}
      notice="Sample portfolio with fictional details."
    />
  );
}
