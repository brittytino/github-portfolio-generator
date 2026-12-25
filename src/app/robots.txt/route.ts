import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/site";


export function GET() {
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /dashboard",
    "Disallow: /api/",
    "Disallow: /auth/error",
    `Sitemap: ${siteUrl}/sitemap.xml`
  ].join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
}
