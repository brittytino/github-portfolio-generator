import type { Metadata } from "next";
import { Dela_Gothic_One } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Console } from "@/components/landing/console";
import { ConnectIsland, PickIsland, PublishIsland } from "@/components/landing/scenes";
import { StartButton } from "@/components/landing/start-buttons";
import { TemplateThumbnail } from "@/components/portfolio/template-thumbnail";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { jsonLd } from "@/lib/json-ld";
import { siteUrl } from "@/lib/site";
import { TEMPLATES } from "@/lib/templates";

const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-display" });

const REPOSITORY = "https://github.com/brittytino/github-portfolio-generator";
const heading = "font-heading text-[clamp(2rem,4.6vw,3.8rem)] leading-[1.05]";
const shells = ["#ffb400", "#8f78ff", "#ff7a7a", "#35c5e6", "#4fd08a"];

const steps = [
  { title: "Plug in GitHub", text: "Sign in with GitHub. It is the only account you need.", Art: ConnectIsland },
  { title: "Pick your projects", text: "Import repositories, then add your experience and skills.", Art: PickIsland },
  { title: "Raise the flag", text: "Choose a template and colors, press publish, share your link.", Art: PublishIsland }
];

const included = [
  ["Resume", "A printable page and a JSON file, always up to date"],
  ["Visitor numbers", "Views, referrers and devices, without cookies"],
  ["Message inbox", "Contact form with a spam trap, no email service needed"],
  ["Your own look", "12 palettes, any accent color, light and dark mode"],
  ["A way out", "Export everything as a website, a backup or a README"]
];

export const metadata: Metadata = {
  title: { absolute: "Playfolio: Free GitHub Portfolio Generator for Developers" },
  description: `Turn your GitHub projects into a developer portfolio website. ${TEMPLATES.length} free templates, many with playable games. Free and open source.`,
  alternates: {
    canonical: "/"
  }
};

export default function HomePage() {
  // WebSite is what search engines read the site name from
  const website = { "@context": "https://schema.org", "@type": "WebSite", name: "Playfolio", url: siteUrl };
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Playfolio",
    applicationCategory: "WebApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD"
    },
    description:
      "Free portfolio generator that turns GitHub projects into a developer portfolio website.",
    url: siteUrl
  };

  const games = TEMPLATES.filter((template) => (template.tags as readonly string[]).includes("game"));

  return (
    <div className={`${display.variable} bg-background text-foreground`} style={{ "--font-inter-tight": "var(--font-display)" } as CSSProperties}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([website, structuredData]) }} />

      {/* Yellow by day, deep violet by night */}
      <div className="overflow-hidden bg-[#ffb400] pb-16 text-[#1b1238] [--shell:#6b4dff] dark:bg-[#1f1546] dark:text-white dark:[--shell:#ffb400]">
        <header className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-5 md:px-8">
          <Link href="/" aria-label="Playfolio home">
            <Logo className="dark:hidden" top="#1b1238" />
            <Logo className="hidden dark:inline-flex" bottom="#8f78ff" />
          </Link>
          <nav className="flex items-center gap-5 font-semibold md:gap-8">
            <Link href="/templates" prefetch={false} className="underline-offset-4 hover:underline">
              Templates
            </Link>
            <a href={REPOSITORY} className="hidden underline-offset-4 hover:underline sm:inline">
              Source code
            </a>
            <span className="text-foreground">
              <ThemeToggle />
            </span>
          </nav>
        </header>

        <main>
          <div className="mx-auto grid max-w-[1240px] items-end gap-7 px-4 pb-10 pt-6 md:px-8 md:pt-8 lg:grid-cols-[2fr_1fr] lg:gap-10">
            <h1 className="font-heading text-[clamp(2.6rem,6vw,4.9rem)] leading-[1.02]">Make a portfolio people play</h1>
            <div>
              <p className="max-w-md text-lg font-medium leading-relaxed">
                Playfolio is a free portfolio generator for developers. Import your GitHub projects, pick one of {TEMPLATES.length} templates and publish.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <StartButton className="bg-[#1b1238] text-white dark:bg-[#ffb400] dark:text-[#1b1238]" />
              </div>
            </div>
          </div>
          <div className="px-3 md:px-8">
            <Console />
          </div>
        </main>
      </div>

      <section className="py-20 md:py-28">
        <div className="mx-auto mb-10 flex max-w-[1240px] flex-wrap items-end justify-between gap-5 px-4 md:px-8">
          <h2 className={heading}>Pick a cartridge</h2>
          <Link href="/templates" prefetch={false} className="font-semibold underline underline-offset-4">
            See all {TEMPLATES.length} templates
          </Link>
        </div>
        <ul className="flex snap-x gap-6 overflow-x-auto px-4 pb-8 pt-4 md:px-[max(2rem,calc((100vw-1240px)/2+2rem))]">
          {games.map((template, index) => (
            <li key={template.id} className="w-[270px] shrink-0 snap-center md:w-[330px]">
              <Link
                href={`/templates/${template.id}`}
                prefetch={false}
                className="block rounded-b-lg rounded-t-3xl border-b-[10px] border-black/25 p-4 pt-3 text-[#1b1238] transition-transform duration-200 hover:-translate-y-3 hover:-rotate-1"
                style={{ background: shells[index % shells.length] }}
              >
                <span aria-hidden className="mb-3 flex justify-center gap-1.5">
                  {[0, 1, 2, 3, 4, 5].map((ridge) => (
                    <i key={ridge} className="h-5 w-2 rounded-full bg-black/20" />
                  ))}
                </span>
                <TemplateThumbnail id={template.id} className="rounded-xl" />
                <span className="mt-3 block rounded-xl bg-white px-4 py-3">
                  <strong className="block font-heading text-lg font-normal leading-tight">{template.name}</strong>
                  <span className="mt-1 block min-h-[2.5rem] text-sm leading-snug">{template.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-[#c9f0ff] py-20 text-[#1b1238] dark:bg-[#0c2b45] dark:text-white md:py-28">
        <div className="mx-auto max-w-[1240px] px-4 md:px-8">
          <h2 className={heading}>Three stops to a live site</h2>
          <ol className="relative mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
            <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-[14%] top-[24%] hidden h-24 w-[72%] md:block">
              <path d="M0 80C160-30 260 130 400 60S700 10 800 70s260 30 400-30" fill="none" stroke="currentColor" strokeWidth="6" strokeDasharray="3 20" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {steps.map(({ title, text, Art }, index) => (
              <li key={title} className={index === 1 ? "relative md:mt-14" : "relative"}>
                <Art />
                <h3 className="mt-3 font-heading text-2xl leading-tight">{title}</h3>
                <p className="mt-2 max-w-sm text-lg leading-relaxed">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[1.25fr_1fr]">
        {/* Compressed in the repository, so it skips the metered image optimizer. */}
        <Image
          src="/images/dashboard.webp"
          alt="The design page, previewing a pixel village portfolio"
          width={1400}
          height={941}
          className="h-auto w-full rounded-3xl border-[10px] border-[#6b4dff]"
        />
        <div>
          <h2 className={heading}>All in the box</h2>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {included.map(([name, text]) => (
              <div key={name} className="py-3.5">
                <dt className="font-bold">{name}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="overflow-hidden bg-[#6b4dff] text-white">
        <div className="mx-auto grid max-w-[1240px] items-end gap-6 px-4 pt-20 md:grid-cols-[1.2fr_1fr] md:px-8">
          <div className="md:pb-20">
            <h2 className="font-heading text-[clamp(2.4rem,6vw,5rem)] leading-[1.02]">Ready, player one?</h2>
            <p className="mt-5 max-w-md text-lg font-medium">Your projects are already on GitHub. Give them a world to live in.</p>
            <StartButton className="mt-8 bg-[#ffb400] text-[#1b1238]" />
          </div>
          <Image src="/images/hero.webp" alt="The Playfolio mascot, a developer at a laptop" width={640} height={427} className="mx-auto h-auto w-full max-w-[560px]" />
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-5 px-4 py-10 md:px-8">
        <Logo bottom="#6b4dff" />
        <nav className="flex flex-wrap gap-6 text-sm font-medium">
          <Link href="/templates" prefetch={false} className="hover:underline">
            Templates
          </Link>
          <a href={REPOSITORY} className="hover:underline">
            Source code
          </a>
          <a href="https://tinobritty.in" className="hover:underline">
            Made by Tino Britty
          </a>
        </nav>
      </footer>
    </div>
  );
}
