import { Check, Circle } from "lucide-react";
import Link from "next/link";

import type { Requirement } from "@/lib/portfolio-view";

export function Checklist({ items }: { items: Requirement[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-3">
          {item.done ? (
            <Check className="h-4 w-4 shrink-0 text-green-500" aria-label="Done" />
          ) : (
            <Circle className="h-4 w-4 shrink-0 text-muted" aria-label="To do" />
          )}
          {item.done ? (
            <span className="text-muted">{item.label}</span>
          ) : (
            <Link href={item.href} className="underline underline-offset-4">
              {item.label}
            </Link>
          )}
          {item.required ? null : <span className="text-xs text-muted">Optional</span>}
        </li>
      ))}
    </ul>
  );
}
