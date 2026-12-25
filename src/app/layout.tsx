import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import "@/app/globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { TEMPLATES } from "@/lib/templates";
import { siteUrl } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Playfolio: Free GitHub Portfolio Generator for Developers",
    template: "%s | Playfolio"
  },
  description:
    `Turn your GitHub projects into a developer portfolio website. ${TEMPLATES.length} free templates, many with playable games. Free and open source.`,
  applicationName: "Playfolio",
  keywords: [
    "Playfolio",
    "portfolio generator",
    "GitHub portfolio generator",
    "free portfolio website",
    "build your own portfolio",
    "publish developer portfolio",
    "GitHub portfolio",
    "student portfolio"
  ],
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "Playfolio: Free GitHub Portfolio Generator for Developers",
    description:
      "Turn your GitHub projects into a developer portfolio website people want to play with.",
    siteName: "Playfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Playfolio: Free GitHub Portfolio Generator for Developers"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Playfolio: Free GitHub Portfolio Generator for Developers",
    description:
      "Turn your GitHub projects into a developer portfolio website people want to play with.",
    images: ["/og-image.png"]
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" }
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
    other: [
      {
        rel: "mask-icon",
        url: "/icons/safari-pinned-tab.svg",
        color: "#ffb400"
      }
    ]
  },
  manifest: "/site.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1
    }
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffb400" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1238" }
  ]
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${interTight.variable} font-sans`}>
        <AppProviders>{children}</AppProviders>
        {/* Only exists on Vercel. Elsewhere its script would 404. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
