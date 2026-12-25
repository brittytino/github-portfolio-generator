export const TEMPLATES = [
  { id: "tower", name: "Tower Builder", description: "Stack floors named after your skills with a crane", tags: ["game"] },
  { id: "board", name: "Board Game", description: "Roll the dice and land on projects and skills", tags: ["game"] },
  { id: "beat", name: "Beat Machine", description: "A working drum machine, with projects as records", tags: ["game"] },
  { id: "vault", name: "Treasure Vault", description: "Follow the treasure through a torch-lit dungeon", tags: ["game"] },
  { id: "garden", name: "Night Garden", description: "Plant glowing flowers in a moonlit meadow", tags: ["game"] },
  { id: "bugs", name: "Bug Hunt", description: "Squash bugs against the clock, spare the features", tags: ["game"] },
  { id: "village", name: "Pixel Village", description: "Walk through a village where every house is a project", tags: ["game"] },
  { id: "racer", name: "Night Drive", description: "A road racer that collects your skills past project billboards", tags: ["game"] },
  { id: "quest", name: "Pixel Quest", description: "A playable pixel runner where visitors collect your skills", tags: ["game"] },
  { id: "arcade", name: "Neon Arcade", description: "An arcade cabinet with a brick breaker built from your skills", tags: ["game"] },
  { id: "match", name: "Toy Box", description: "A memory game with your skills and building-brick projects", tags: ["game"] },
  { id: "roster", name: "Character Select", description: "A comic fighting-game screen for picking projects", tags: ["game"] },
  { id: "detective", name: "Case Board", description: "Drag photos and red string around a cork board", tags: ["game"] },
  { id: "reef", name: "Deep Dive", description: "Scroll from the surface to the sea bed and spot creatures", tags: ["game"] },
  { id: "cosmos", name: "Space Explorer", description: "Your projects orbit you as planets to visit", tags: ["game"] },
  { id: "deck", name: "Collector Deck", description: "Holographic project cards that tilt and flip", tags: ["game"] },
  { id: "city", name: "Project City", description: "An isometric city where every building is a project", tags: ["game"] },
  { id: "prism", name: "Prism Studio", description: "Sculpted shapes, vivid color and a picture-led grid", tags: ["visual"] },
  { id: "cinematic", name: "Cinematic Clean", description: "Centered hero with glass panels", tags: ["bold", "dark"] },
  { id: "swipe", name: "Bento Deck", description: "Projects beside a compact info column", tags: ["modern", "grid"] },
  { id: "editorial", name: "Editorial Grid", description: "Serif headlines and generous whitespace", tags: ["writer", "elegant"] },
  { id: "executive", name: "Executive Sidebar", description: "Sticky profile sidebar, corporate tone", tags: ["professional"] },
  { id: "monolith", name: "Monolith", description: "Hard edges, heavy type, offset shadows", tags: ["brutalist", "bold"] },
  { id: "atelier", name: "Atelier Signature", description: "Soft oversized curves for creative work", tags: ["creative", "elegant"] },
  { id: "terminal", name: "Terminal", description: "Your portfolio as a shell session", tags: ["developer", "mono"] },
  { id: "ide", name: "Code Editor", description: "File tree, tabs and line numbers", tags: ["developer", "mono"] },
  { id: "timeline", name: "Career Timeline", description: "Experience first, on a vertical timeline", tags: ["professional", "experienced"] },
  { id: "newspaper", name: "Front Page", description: "A broadsheet with columns and a masthead", tags: ["creative", "writer"] },
  { id: "split", name: "Split Screen", description: "Fixed intro on the left, work on the right", tags: ["modern", "bold"] },
  { id: "minimal", name: "Minimal", description: "One quiet column, text first", tags: ["simple", "writer"] },
  { id: "retro", name: "Retro Desktop", description: "Nineties windows with title bars", tags: ["creative", "playful"] },
  { id: "showcase", name: "Project Showcase", description: "Large alternating project case studies", tags: ["creative", "visual"] }
] as const;

export type TemplateId = (typeof TEMPLATES)[number]["id"];

type Palette = {
  id: string;
  name: string;
  description: string;
  /** Layout used by portfolios saved before layouts and palettes were separate. */
  legacyTemplate?: TemplateId;
  /** Hex copies of the CSS variables in globals.css, for previews, OG images and exports. */
  dark: { background: string; surface: string; foreground: string };
  light: { background: string; surface: string; foreground: string };
  accent: string;
  /** Supporting colors for illustrations and generated project art. */
  accents: readonly [string, string];
};

export const PALETTES: readonly Palette[] = [
  { id: "midnight-inferno", name: "Midnight Inferno", description: "Black canvas, amber glow", legacyTemplate: "cinematic", dark: { background: "#000000", surface: "#0a0a0a", foreground: "#fafafa" }, light: { background: "#ffffff", surface: "#fafafa", foreground: "#171717" }, accent: "#ffbf00", accents: ["#ff5e3a", "#7c5cff"] },
  { id: "ocean-breeze", name: "Ocean Breeze", description: "Deep blue with bright cyan", legacyTemplate: "swipe", dark: { background: "#05080f", surface: "#0a121f", foreground: "#f8fafc" }, light: { background: "#fbfcfd", surface: "#f0f5fa", foreground: "#0d1526" }, accent: "#0dcaf2", accents: ["#3b6bff", "#ff8a5c"] },
  { id: "forest-whisper", name: "Forest Whisper", description: "Dark greens with fresh lime", legacyTemplate: "editorial", dark: { background: "#060e09", surface: "#0c1d12", foreground: "#f8fbf9" }, light: { background: "#fcfdfc", surface: "#f3f7f4", foreground: "#0d2615" }, accent: "#33cc4d", accents: ["#d4d94a", "#1fa8a0"] },
  { id: "sunset-glow", name: "Sunset Glow", description: "Royal violet with warm orange", legacyTemplate: "executive", dark: { background: "#0b060e", surface: "#170c1d", foreground: "#fbf8fb" }, light: { background: "#fdfcfc", surface: "#f7f5f3", foreground: "#1e0d26" }, accent: "#f47d25", accents: ["#d6409f", "#7a4dff"] },
  { id: "monochrome-exec", name: "Monochrome Exec", description: "Pure black and white", legacyTemplate: "monolith", dark: { background: "#050505", surface: "#141414", foreground: "#ffffff" }, light: { background: "#fafafa", surface: "#ffffff", foreground: "#0d0d0d" }, accent: "#808080", accents: ["#b8b8b8", "#5a5a5a"] },
  { id: "rose-luxe", name: "Rose Luxe", description: "Burgundy depth with rose gold", legacyTemplate: "atelier", dark: { background: "#1e0b12", surface: "#30121e", foreground: "#fbf8fa" }, light: { background: "#fdf7fa", surface: "#f8f1f5", foreground: "#2e1921" }, accent: "#d978a5", accents: ["#f3b58a", "#8f5bd6"] },
  { id: "nord-frost", name: "Nord Frost", description: "Arctic slate and pale ice", dark: { background: "#242933", surface: "#2e3440", foreground: "#eceff4" }, light: { background: "#f7f9fb", surface: "#e9edf3", foreground: "#2e3440" }, accent: "#88c0d0", accents: ["#b48ead", "#ebcb8b"] },
  { id: "dracula-night", name: "Dracula Night", description: "Ink purple with electric violet", dark: { background: "#1e1f29", surface: "#282a36", foreground: "#f8f8f2" }, light: { background: "#fbfaff", surface: "#f1eefb", foreground: "#282a36" }, accent: "#bd93f9", accents: ["#ff79c6", "#8be9fd"] },
  { id: "solar-paper", name: "Solar Paper", description: "Warm paper and deep teal", dark: { background: "#002b36", surface: "#073642", foreground: "#fdf6e3" }, light: { background: "#fdf6e3", surface: "#eee8d5", foreground: "#073642" }, accent: "#2aa198", accents: ["#cb4b16", "#b58900"] },
  { id: "cyber-neon", name: "Cyber Neon", description: "Near-black with hot magenta", dark: { background: "#0a0612", surface: "#150d24", foreground: "#f5f0ff" }, light: { background: "#fdf9ff", surface: "#f6ecfb", foreground: "#1f0f33" }, accent: "#ff2e97", accents: ["#22d3ee", "#8a3ffc"] },
  { id: "coffee-house", name: "Coffee House", description: "Espresso, cream and caramel", dark: { background: "#17110d", surface: "#231a14", foreground: "#f7efe6" }, light: { background: "#fbf7f2", surface: "#f2e9de", foreground: "#2c1f16" }, accent: "#c98b4b", accents: ["#7f9b6b", "#b5503c"] },
  { id: "phosphor", name: "Phosphor", description: "Black glass, terminal green", dark: { background: "#030a05", surface: "#08140b", foreground: "#d7ffe0" }, light: { background: "#f6fbf7", surface: "#e8f3ea", foreground: "#0b2411" }, accent: "#3ddc6d", accents: ["#b6e23c", "#1fb5a8"] }
];

export const DEFAULT_PALETTE = PALETTES[0];

export function getPalette(id?: string | null): Palette {
  return PALETTES.find((palette) => palette.id === id) ?? DEFAULT_PALETTE;
}

export function isPaletteId(id: unknown): id is string {
  return PALETTES.some((palette) => palette.id === id);
}

export function isTemplateId(id: unknown): id is TemplateId {
  return TEMPLATES.some((template) => template.id === id);
}

/** Explicit template first, then the palette's original layout, then the default. */
export function resolveTemplate(template?: string | null, paletteId?: string | null): TemplateId {
  if (isTemplateId(template)) {
    return template;
  }
  return getPalette(paletteId).legacyTemplate ?? "cinematic";
}

/** Palette each layout is shown with in the gallery. */
export const DEMO_PALETTES: Record<TemplateId, string> = {
  tower: "ocean-breeze",
  board: "dracula-night",
  beat: "cyber-neon",
  vault: "midnight-inferno",
  garden: "rose-luxe",
  bugs: "solar-paper",
  village: "forest-whisper",
  racer: "midnight-inferno",
  match: "solar-paper",
  roster: "sunset-glow",
  detective: "coffee-house",
  reef: "ocean-breeze",
  quest: "sunset-glow",
  arcade: "cyber-neon",
  cosmos: "dracula-night",
  deck: "midnight-inferno",
  city: "ocean-breeze",
  prism: "rose-luxe",
  cinematic: "midnight-inferno",
  swipe: "ocean-breeze",
  editorial: "forest-whisper",
  executive: "sunset-glow",
  monolith: "monochrome-exec",
  atelier: "rose-luxe",
  terminal: "phosphor",
  ide: "dracula-night",
  timeline: "nord-frost",
  newspaper: "monochrome-exec",
  split: "cyber-neon",
  minimal: "solar-paper",
  retro: "coffee-house",
  showcase: "ocean-breeze"
};
