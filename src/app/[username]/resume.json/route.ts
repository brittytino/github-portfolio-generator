import { NextResponse } from "next/server";

import { toJsonResume } from "@/lib/exporters";
import { getPublishedView } from "@/lib/published";

// Cached like the portfolio page: see ../page.tsx.
export const revalidate = 86400;
export const generateStaticParams = () => [];

export async function GET(_: Request, { params }: { params: Promise<{ username: string }> }) {
  const view = await getPublishedView((await params).username);
  if (!view) {
    return NextResponse.json({ error: "Portfolio not found" }, { status: 404 });
  }
  return NextResponse.json(toJsonResume(view), {
    headers: { "Access-Control-Allow-Origin": "*" }
  });
}
