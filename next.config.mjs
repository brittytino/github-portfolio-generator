/** @type {import('next').NextConfig} */
const nextConfig = {
  // Self-contained server bundle for the Dockerfile. Vercel ignores it.
  output: process.env.DOCKER_BUILD === "true" ? "standalone" : undefined,
  // Images ship pre-compressed, so the metered optimizer is not needed.
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ]
      },
      {
        // Files in public/ otherwise get re-requested on every visit.
        source: "/:folder(demo|images|icons|templates)/:file*.:ext(webp|svg|png)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }]
      }
    ];
  }
};

export default nextConfig;
