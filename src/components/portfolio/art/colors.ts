export const C1 = "hsl(var(--primary))";
export const C2 = "hsl(var(--accent-2))";
export const C3 = "hsl(var(--accent-3))";
export const BG = "hsl(var(--background))";

export const mix = (a: string, percent: number, b: string) => `color-mix(in oklab, ${a} ${percent}%, ${b})`;
export const shade = (color: string, percent: number) => mix(color, 100 - percent, "black");
export const lighten = (color: string, percent: number) => mix(color, 100 - percent, "white");

/** Small seeded generator, so a title always gets the same artwork. */
export function seeded(text: string) {
  let state = 2166136261;
  for (const char of text) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
