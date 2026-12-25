import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { PrintButton } from "@/components/portfolio/print-button";
import { displayUrl, getSocials, period } from "@/components/portfolio/sections";
import { getOwnerView, getPublishedView } from "@/lib/published";

type PageProps = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const view = await getPublishedView((await params).username);
  return {
    title: { absolute: view ? `${view.name} - Resume` : "Resume" },
    robots: { index: false, follow: true }
  };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 border-b border-black pb-1 text-base font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Entry({ title, meta, children }: { title: string; meta: string; children?: ReactNode }) {
  return (
    <div className="mb-3 break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-neutral-600">{meta}</p>
      </div>
      {children}
    </div>
  );
}

/** Plain single-column markup on purpose: applicant tracking systems parse it reliably. */
export default async function ResumePage({ params }: PageProps) {
  const { username } = await params;
  const view = (await getPublishedView(username)) ?? (await getOwnerView(username))?.view;
  if (!view) notFound();

  const contact = [view.location, view.email, ...getSocials(view).map((social) => displayUrl(social.url))];

  return (
    <div className="min-h-screen bg-neutral-200 py-8 text-black print:bg-white print:py-0">
      <style>{"@page { margin: 14mm; }"}</style>
      <div className="mx-auto mb-4 flex max-w-[820px] items-center justify-between px-4 print:hidden">
        <Link href={`/${view.username}`} className="text-sm underline underline-offset-4">
          Back to portfolio
        </Link>
        <PrintButton />
      </div>

      <main className="mx-auto max-w-[820px] bg-white p-6 text-sm leading-relaxed md:p-12 print:max-w-none print:p-0">
        <h1 className="text-3xl font-bold">{view.name}</h1>
        {view.headline ? <p className="text-lg">{view.headline}</p> : null}
        <p className="mt-1 text-neutral-600">{contact.filter(Boolean).join(" | ")}</p>

        {view.showAbout && view.bio ? (
          <Section title="Summary">
            <p className="whitespace-pre-line">{view.bio}</p>
          </Section>
        ) : null}

        {view.experience.length > 0 ? (
          <Section title="Experience">
            {view.experience.map((item, index) => (
              <Entry
                key={index}
                title={`${item.role}, ${item.company}`}
                meta={[period(item), item.location].filter(Boolean).join(" | ")}
              >
                <p className="whitespace-pre-line">{item.summary}</p>
              </Entry>
            ))}
          </Section>
        ) : null}

        {view.projects.length > 0 ? (
          <Section title="Projects">
            {view.projects.slice(0, 8).map((project) => (
              <Entry
                key={project.id}
                title={project.title}
                meta={displayUrl(project.liveUrl || project.githubUrl)}
              >
                <p>{project.description}</p>
                {project.tech.length > 0 ? (
                  <p className="text-neutral-600">Technologies: {project.tech.join(", ")}</p>
                ) : null}
              </Entry>
            ))}
          </Section>
        ) : null}

        {view.skills.length > 0 ? (
          <Section title="Skills">
            <p>{view.skills.join(", ")}</p>
          </Section>
        ) : null}

        {view.education.length > 0 ? (
          <Section title="Education">
            {view.education.map((item, index) => (
              <Entry key={index} title={[item.degree, item.school].filter(Boolean).join(", ")} meta={period(item)}>
                <p className="whitespace-pre-line">{item.summary}</p>
              </Entry>
            ))}
          </Section>
        ) : null}

        {view.certifications.length > 0 ? (
          <Section title="Certifications">
            {view.certifications.map((item, index) => (
              <Entry key={index} title={[item.name, item.issuer].filter(Boolean).join(", ")} meta={item.date} />
            ))}
          </Section>
        ) : null}
      </main>
    </div>
  );
}
