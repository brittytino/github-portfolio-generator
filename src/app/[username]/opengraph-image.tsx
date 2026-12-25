import { ImageResponse } from "next/og";

import { readableOn } from "@/lib/color";
import { getPublishedView } from "@/lib/published";
import { siteHost } from "@/lib/site";
import { getPalette } from "@/lib/templates";

export const alt = "Developer portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Cached like the portfolio page: see page.tsx. Drawing the image is the costliest render in the app.
export const revalidate = 86400;
export const generateStaticParams = () => [];

export default async function OpenGraphImage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const view = await getPublishedView(username);
  const palette = getPalette(view?.paletteId);
  const accent = view?.accent || palette.accent;
  const name = view?.name ?? "Playfolio";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: palette.dark.background,
          color: palette.dark.foreground,
          borderLeft: `24px solid ${accent}`
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: name.length > 22 ? 72 : 96, fontWeight: 700, lineHeight: 1.05 }}>{name}</div>
          <div style={{ marginTop: 24, fontSize: 38, opacity: 0.8 }}>
            {(view?.headline || "Developer portfolio").slice(0, 100)}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {(view?.skills ?? []).slice(0, 6).map((skill) => (
            <div
              key={skill}
              style={{ display: "flex", padding: "10px 22px", fontSize: 26, background: accent, color: readableOn(accent) }}
            >
              {skill}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 28, opacity: 0.7 }}>
          {view ? `${siteHost}/${view.username}` : siteHost}
        </div>
      </div>
    ),
    size
  );
}
