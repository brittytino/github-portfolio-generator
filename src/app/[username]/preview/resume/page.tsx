import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ResumeDocument } from "@/components/portfolio/resume-document";
import { getOwnerView } from "@/lib/published";

export const metadata: Metadata = { title: "Resume preview", robots: { index: false, follow: false } };

export default async function ResumePreviewPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const owner = await getOwnerView(username);
  if (!owner) redirect(`/${username}/resume`);
  return <ResumeDocument view={owner.view} />;
}
