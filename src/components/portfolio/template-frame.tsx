/** A live template scaled down to a thumbnail. Inert: it is a picture, not a page to use. */
export function TemplateFrame({ src, title }: { src: string; title: string }) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-surface [container-type:inline-size]">
      <iframe
        src={src}
        title={title}
        loading="lazy"
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 h-[960px] w-[1280px] origin-top-left border-0"
        style={{ transform: "scale(calc(100cqw / 1280px))" }}
      />
    </div>
  );
}
