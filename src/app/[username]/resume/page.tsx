import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ResumeDocument } from "@/components/portfolio/resume-document";
import { getPublishedView } from "@/lib/published";

type PageProps = { params: Promise<{ username: string }> };

// Cached like the portfolio page: see ../page.tsx.
export const revalidate = 86400;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const view = await getPublishedView((await params).username);
  return {
    title: { absolute: view ? `${view.name} - Resume` : "Resume" },
    robots: { index: false, follow: true }
  };
}

export default async function ResumePage({ params }: PageProps) {
  const { username } = await params;
  const view = await getPublishedView(username);
  if (!view) notFound();
  if (view.username !== username) redirect(`/${view.username}/resume`);
  return <ResumeDocument view={view} />;
}
