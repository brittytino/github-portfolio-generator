"use client";

import { useState } from "react";

type Day = { day: string; total: number };

const format = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Rounds up to a round number, never below 4 so the middle gridline stays a whole number. */
function niceMax(value: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 4)));
  return [2, 4, 6, 8, 10].map((step) => step * power).find((step) => step >= Math.max(value, 4)) ?? value;
}

export function ViewsChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((day) => day.total)));
  const shown = active === null ? null : days[active];

  return (
    <figure>
      <div className="flex gap-3">
        <div className="flex h-52 w-8 flex-col justify-between text-right text-xs tabular-nums text-muted" aria-hidden>
          {[max, max / 2, 0].map((tick) => (
            <span key={tick} className="-my-2">{tick.toLocaleString("en-US")}</span>
          ))}
        </div>
        <div className="relative h-52 min-w-0 flex-1" onMouseLeave={() => setActive(null)}>
          <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>
            {[0, 1, 2].map((line) => (
              <span key={line} className="border-t border-border" />
            ))}
          </div>
          <div className="absolute inset-0 flex">
            {days.map((day, index) => (
              <div
                key={day.day}
                className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
                onMouseEnter={() => setActive(index)}
                onTouchStart={() => setActive(index)}
              >
                <div
                  className={`w-full max-w-6 rounded-t bg-amber-600 transition-opacity dark:bg-amber-500 ${
                    active !== null && active !== index ? "opacity-50" : ""
                  }`}
                  style={{ height: `${(day.total / max) * 100}%` }}
                />
              </div>
            ))}
          </div>
          {shown && active !== null ? (
            <div
              className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-border bg-background px-3 py-2 text-sm shadow-lg"
              style={{
                left: `${((active + 0.5) / days.length) * 100}%`,
                transform: `translateX(${active > days.length / 2 ? "calc(-100% - 10px)" : "10px"})`
              }}
            >
              <span className="font-semibold tabular-nums">{shown.total}</span>
              <span className="text-muted"> {shown.total === 1 ? "view" : "views"}, {format(shown.day)}</span>
            </div>
          ) : null}
        </div>
      </div>
      <div className="mt-2 flex justify-between pl-11 text-xs text-muted" aria-hidden>
        <span>{format(days[0].day)}</span>
        <span>{format(days[Math.floor(days.length / 2)].day)}</span>
        <span>{format(days[days.length - 1].day)}</span>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-muted">Show as table</summary>
        <div className="mt-2 max-h-60 overflow-y-auto">
          <table className="w-full max-w-xs text-left tabular-nums">
            <thead>
              <tr>
                <th className="py-1">Day (UTC)</th>
                <th className="py-1 text-right">Views</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.day} className="border-t border-border">
                  <td className="py-1">{format(day.day)}</td>
                  <td className="py-1 text-right">{day.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
