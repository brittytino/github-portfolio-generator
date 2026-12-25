"use client";

import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { useState } from "react";

import { updateSettingsAction } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { moveItem } from "@/lib/utils";
import type { PortfolioSettings, SectionKey } from "@/lib/validation";

const fonts: Record<PortfolioSettings["font"], string> = {
  default: "Template default",
  serif: "Serif",
  mono: "Monospace",
  rounded: "Rounded"
};

export function SectionsEditor({ initial }: { initial: Pick<PortfolioSettings, "order" | "hidden" | "font"> }) {
  const [order, setOrder] = useState<SectionKey[]>(initial.order);
  const [hidden, setHidden] = useState<SectionKey[]>(initial.hidden);
  const [font, setFont] = useState(initial.font);
  const { pending, run } = useAction();

  return (
    <Card className="hover:translate-y-0">
      <h3 className="text-lg font-semibold">Sections and font</h3>
      <p className="mt-1 text-sm text-muted">
        Empty sections never show. Some templates give a section a fixed place, such as skills in a sidebar.
      </p>

      <ol className="mt-4 max-w-xl divide-y divide-border rounded-xl border border-border">
        {order.map((key, index) => (
          <li key={key} className="flex items-center justify-between px-4 py-2">
            <label className="flex items-center gap-3 text-sm font-medium capitalize">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[hsl(var(--primary))]"
                checked={!hidden.includes(key)}
                onChange={(event) =>
                  setHidden(event.target.checked ? hidden.filter((item) => item !== key) : [...hidden, key])
                }
              />
              {key}
            </label>
            <span className="flex">
              <Button variant="ghost" size="sm" aria-label={`Move ${key} up`} disabled={index === 0} onClick={() => setOrder(moveItem(order, index, -1))}>
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" aria-label={`Move ${key} down`} disabled={index === order.length - 1} onClick={() => setOrder(moveItem(order, index, 1))}>
                <ArrowDown className="h-4 w-4" />
              </Button>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-5 grid max-w-xl gap-2">
        <Label htmlFor="font">Font</Label>
        <select
          id="font"
          value={font}
          onChange={(event) => setFont(event.target.value as PortfolioSettings["font"])}
          className="h-11 rounded-2xl border border-input bg-input px-4 text-sm"
        >
          {Object.entries(fonts).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <Button className="mt-5" disabled={pending} onClick={() => run(() => updateSettingsAction({ order, hidden, font }))}>
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Save sections
      </Button>
    </Card>
  );
}
