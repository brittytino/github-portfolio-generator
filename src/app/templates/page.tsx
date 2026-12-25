import type { Metadata } from "next";
import Link from "next/link";

import { TemplateFrame } from "@/components/portfolio/template-frame";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { DEMO_PALETTES, PALETTES, TEMPLATES } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Free portfolio templates",
  description: `${TEMPLATES.length} free developer portfolio templates in ${PALETTES.length} color palettes.`,
  alternates: { canonical: "/templates" }
};

export default function TemplatesPage() {
  return (
    <main className="container py-8 md:py-14">
      <header className="mb-12 flex items-start justify-between gap-6">
        <div>
          <Link href="/" className="text-sm text-muted underline underline-offset-4 hover:text-foreground">
            BYOP home
          </Link>
          <h1 className="mt-6 font-heading text-4xl font-black tracking-tight md:text-6xl">
            {TEMPLATES.length} templates, all free
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Every template works with all {PALETTES.length} palettes or your own accent color, in light and dark
            mode. You can switch at any time without re-entering anything.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <ul className="grid gap-10 md:grid-cols-2 xl:grid-cols-3">
        {TEMPLATES.map((template) => (
          <li key={template.id}>
            <Link href={`/templates/${template.id}`} className="group block">
              <TemplateFrame
                src={`/templates/${template.id}?embed=true&palette=${DEMO_PALETTES[template.id]}`}
                title={`${template.name} thumbnail`}
              />
              <h2 className="mt-4 font-heading text-xl font-bold group-hover:underline">{template.name}</h2>
              <p className="mt-1 text-sm text-muted">{template.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
