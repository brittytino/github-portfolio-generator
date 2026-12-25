import type { ComponentType, CSSProperties } from "react";

import {
  AtelierTemplate,
  CinematicTemplate,
  EditorialTemplate,
  ExecutiveTemplate,
  MonolithTemplate,
  SwipeTemplate
} from "@/components/portfolio/classic-templates";
import {
  ArcadeTemplate,
  CityTemplate,
  CosmosTemplate,
  DeckTemplate,
  PrismTemplate,
  QuestTemplate
} from "@/components/portfolio/game-templates";
import {
  IdeTemplate,
  MinimalTemplate,
  NewspaperTemplate,
  RetroTemplate,
  ShowcaseTemplate,
  SplitTemplate,
  TerminalTemplate,
  TimelineTemplate
} from "@/components/portfolio/modern-templates";
import {
  BeatTemplate,
  BoardTemplate,
  BugsTemplate,
  GardenTemplate,
  TowerTemplate,
  VaultTemplate
} from "@/components/portfolio/party-templates";
import {
  DetectiveTemplate,
  MatchTemplate,
  RacerTemplate,
  ReefTemplate,
  RosterTemplate,
  VillageTemplate
} from "@/components/portfolio/play-templates";
import { Footer, Topbar, type TemplateProps } from "@/components/portfolio/sections";
import { hexToHsl, readableOn, rotateHue } from "@/lib/color";
import { jsonLd } from "@/lib/json-ld";
import type { PortfolioView } from "@/lib/portfolio-view";
import { siteUrl } from "@/lib/site";
import { getPalette, type TemplateId } from "@/lib/templates";
import { cn } from "@/lib/utils";

/** `topbar: false` templates include their own header. */
const templates: Record<TemplateId, { component: ComponentType<TemplateProps>; topbar: boolean }> = {
  tower: { component: TowerTemplate, topbar: false },
  board: { component: BoardTemplate, topbar: false },
  beat: { component: BeatTemplate, topbar: false },
  vault: { component: VaultTemplate, topbar: false },
  garden: { component: GardenTemplate, topbar: false },
  bugs: { component: BugsTemplate, topbar: false },
  village: { component: VillageTemplate, topbar: false },
  racer: { component: RacerTemplate, topbar: false },
  match: { component: MatchTemplate, topbar: false },
  roster: { component: RosterTemplate, topbar: false },
  detective: { component: DetectiveTemplate, topbar: false },
  reef: { component: ReefTemplate, topbar: false },
  quest: { component: QuestTemplate, topbar: false },
  arcade: { component: ArcadeTemplate, topbar: false },
  cosmos: { component: CosmosTemplate, topbar: false },
  deck: { component: DeckTemplate, topbar: false },
  city: { component: CityTemplate, topbar: false },
  prism: { component: PrismTemplate, topbar: false },
  cinematic: { component: CinematicTemplate, topbar: true },
  swipe: { component: SwipeTemplate, topbar: true },
  editorial: { component: EditorialTemplate, topbar: true },
  executive: { component: ExecutiveTemplate, topbar: true },
  monolith: { component: MonolithTemplate, topbar: true },
  atelier: { component: AtelierTemplate, topbar: true },
  terminal: { component: TerminalTemplate, topbar: false },
  ide: { component: IdeTemplate, topbar: false },
  timeline: { component: TimelineTemplate, topbar: true },
  newspaper: { component: NewspaperTemplate, topbar: false },
  split: { component: SplitTemplate, topbar: false },
  minimal: { component: MinimalTemplate, topbar: false },
  retro: { component: RetroTemplate, topbar: false },
  showcase: { component: ShowcaseTemplate, topbar: false }
};

const fontStacks: Record<string, string> = {
  serif: "Georgia, 'Times New Roman'",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas",
  rounded: "ui-rounded, 'Hiragino Maru Gothic ProN', Quicksand, Nunito"
};

function getStyle(view: PortfolioView) {
  // A custom accent brings its own supporting colors, so the art still matches it.
  const [second, third] = view.accent
    ? [rotateHue(view.accent, 40), rotateHue(view.accent, 300)]
    : getPalette(view.paletteId).accents.map(hexToHsl);
  const style: Record<string, string> = { "--accent-2": second, "--accent-3": third };
  if (view.accent) {
    const accent = hexToHsl(view.accent);
    style["--primary"] = accent;
    style["--ring"] = accent;
    style["--primary-foreground"] = hexToHsl(readableOn(view.accent));
  }
  const font = fontStacks[view.settings.font];
  if (font) {
    style["--font-inter"] = font;
    style["--font-inter-tight"] = font;
  }
  return style as CSSProperties;
}

type PublicPortfolioTemplateProps = {
  view: PortfolioView;
  notice?: string;
};

export function PublicPortfolioTemplate({ view, notice }: PublicPortfolioTemplateProps) {
  const { component: Template, topbar } = templates[view.template];

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: view.name,
    url: `${siteUrl}/${view.username}`,
    description: view.headline || view.bio || "Developer portfolio",
    image: view.avatarUrl || undefined,
    jobTitle: view.headline || undefined,
    knowsAbout: view.skills,
    sameAs: Object.values(view.links)
  };

  return (
    <main
      style={getStyle(view)}
      className={cn(
        "noise isolate min-h-screen overflow-x-clip bg-background font-sans text-foreground",
        `theme-${view.paletteId}`
      )}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personSchema) }} />
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute right-0 top-0 h-[30rem] w-[30rem] -translate-y-1/3 translate-x-1/3 rounded-full bg-primary/10 blur-[120px]" />
      </div>

      {notice ? (
        <p data-notice className="relative z-20 border-b border-yellow-500/40 bg-yellow-500/15 px-4 py-3 text-center text-sm">
          {notice}
        </p>
      ) : null}
      {topbar ? <Topbar view={view} /> : null}
      <Template view={view} />
      <Footer view={view} />
    </main>
  );
}
