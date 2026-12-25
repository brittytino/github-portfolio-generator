import { cn } from "@/lib/utils";

const TOP = "M8 5h27a13.5 13.5 0 0 1 0 27H8zM19 11.5v14l12-7z";
const BOTTOM = "M8 34h20v20a5 5 0 0 1-5 5H8zM16 40.5v4h-4v4h4v4h4v-4h4v-4h-4v-4z";

/** A P stacked from two blocks, with play and plus cut out: play, and build. Same shape as src/public/logo.svg. */
export function LogoMark({ className, top = "#ffb400", bottom = "#6b4dff" }: { className?: string; top?: string; bottom?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" fillRule="evenodd" className={className}>
      <path d={TOP} fill={top} />
      <path d={BOTTOM} fill={bottom} />
    </svg>
  );
}

export function Logo({ className, top, bottom }: { className?: string; top?: string; bottom?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-2xl font-black tracking-tight", className)}>
      <LogoMark className="h-[1.35em] w-[1.35em]" top={top} bottom={bottom} />
      Playfolio
    </span>
  );
}
