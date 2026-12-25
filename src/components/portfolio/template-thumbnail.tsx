import type { TemplateId } from "@/lib/templates";
import { cn } from "@/lib/utils";

/** Picture made by `npm run templates:thumbnails`. A live frame would cost about 20 requests each. */
export function TemplateThumbnail({ id, className }: { id: TemplateId; className?: string }) {
  return (
    // Already small and compressed, so it skips the metered image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/templates/${id}.webp`}
      alt=""
      width={640}
      height={480}
      loading="lazy"
      decoding="async"
      className={cn("aspect-[4/3] w-full object-cover", className)}
    />
  );
}
