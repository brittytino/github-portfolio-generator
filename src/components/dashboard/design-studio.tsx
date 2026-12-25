"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { setAppearanceAction } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { useDeferredPreview } from "@/components/dashboard/use-deferred-preview";
import { TemplateFrame } from "@/components/portfolio/template-frame";
import { TemplateThumbnail } from "@/components/portfolio/template-thumbnail";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PALETTES, TEMPLATES } from "@/lib/templates";
import { cn } from "@/lib/utils";

type Design = { template: string; palette: string; accent: string };

export function DesignStudio({ username, initial }: { username: string; initial: Design }) {
  const [design, setDesign] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const { pending, run } = useAction();

  const dirty = JSON.stringify(design) !== JSON.stringify(saved);
  const preview = `/${username}/preview?${new URLSearchParams(design)}`;
  const frameSrc = useDeferredPreview(`${preview}&embed=true`);
  const palette = PALETTES.find((item) => item.id === design.palette) ?? PALETTES[0];

  return (
    <div className="space-y-6">
      <Card className="hover:translate-y-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Design</h2>
            <p className="mt-1 text-sm text-muted">Previewed with your own content. Visitors see it after you save.</p>
          </div>
          <div className="flex gap-2">
            <Link
              href={preview}
              prefetch={false}
              target="_blank"
              className="inline-flex h-9 items-center rounded-xl border border-border px-3 text-sm font-medium hover:border-primary/45"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Full preview
            </Link>
            <Button size="sm" disabled={!dirty || pending} onClick={() => run(() => setAppearanceAction(design), () => setSaved(design))}>
              {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {dirty ? "Save design" : "Saved"}
            </Button>
          </div>
        </div>
        <TemplateFrame src={frameSrc} title="Preview of your portfolio" />
      </Card>

      <Card className="hover:translate-y-0">
        <h3 className="text-lg font-semibold">Template</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              aria-pressed={design.template === template.id}
              onClick={() => setDesign({ ...design, template: template.id })}
              className="overflow-hidden rounded-xl border border-border text-left transition-colors hover:border-foreground/40 aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:ring-1 aria-pressed:ring-primary"
            >
              <TemplateThumbnail id={template.id} />
              <span className="block px-4 pt-3 font-medium">{template.name}</span>
              <span className="block px-4 pb-4 pt-1 text-sm text-muted">{template.description}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="hover:translate-y-0">
        <h3 className="text-lg font-semibold">Colors</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {PALETTES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={design.palette === item.id}
              onClick={() => setDesign({ ...design, palette: item.id })}
              className="overflow-hidden rounded-xl border border-border text-left transition-colors hover:border-foreground/40 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
            >
              <span className="flex h-12" aria-hidden>
                {[item.dark.background, item.dark.surface, item.accent, item.light.surface, item.light.background].map(
                  (color, index) => (
                    <span key={index} className={cn("flex-1", index === 2 && "flex-[2]")} style={{ backgroundColor: color }} />
                  )
                )}
              </span>
              <span className="block px-3 py-2 text-sm font-medium">{item.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-3 text-sm font-medium">
            <input
              type="color"
              value={design.accent || palette.accent}
              onChange={(event) => setDesign({ ...design, accent: event.target.value })}
              className="h-10 w-14 cursor-pointer rounded-lg border border-border bg-transparent p-1"
            />
            Custom accent color
          </label>
          {design.accent ? (
            <Button variant="ghost" size="sm" onClick={() => setDesign({ ...design, accent: "" })}>
              Use palette color
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
