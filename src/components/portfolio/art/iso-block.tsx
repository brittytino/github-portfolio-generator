import { lighten, shade } from "@/components/portfolio/art/colors";

/** Isometric block, drawn from the center of its base. */
export function IsoBlock({ x, y, w, h, color }: { x: number; y: number; w: number; h: number; color: string }) {
  const d = w / 2;
  [x, y, h] = [x, y, h].map(Math.round);
  return (
    <>
      <path d={`M${x - w} ${y}v${-h}l${w} ${d}v${h}z`} fill={shade(color, 22)} />
      <path d={`M${x + w} ${y}v${-h}l${-w} ${d}v${h}z`} fill={shade(color, 44)} />
      <path d={`M${x - w} ${y - h}l${w} ${-d}l${w} ${d}l${-w} ${d}z`} fill={lighten(color, 14)} />
    </>
  );
}
