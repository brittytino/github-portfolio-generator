import Link from "next/link";

import { ViewsChart } from "@/components/dashboard/views-chart";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/dashboard";
import { getAnalytics, type Breakdown } from "@/lib/repositories";

const RANGES = [7, 30, 90];

function BreakdownCard({ title, rows }: { title: string; rows: Breakdown[] }) {
  return (
    <Card className="hover:translate-y-0">
      <h3 className="font-semibold">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No data yet</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {rows.map((row) => (
            <li key={row.label} className="flex justify-between gap-4">
              <span className="truncate">{row.label}</span>
              <span className="tabular-nums text-muted">{row.total}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default async function AnalyticsPage({
  searchParams
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const user = await requireUser();
  const requested = Number((await searchParams).days);
  const days = RANGES.includes(requested) ? requested : 30;
  const { daily, summary, referrers, devices, countries } = await getAnalytics(user.id, days);

  const stats = [
    { label: `Views, last ${days} days`, value: summary.period, note: `${summary.previous} in the ${days} days before` },
    { label: "Daily unique visitors", value: summary.visitors, note: "One person on two days counts twice" },
    { label: "Views, all time", value: summary.total, note: "Your own visits are not counted" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Analytics</h2>
        <nav aria-label="Time range" className="flex gap-1 rounded-xl border border-border p-1 text-sm">
          {RANGES.map((range) => (
            <Link
              key={range}
              href={`/dashboard/analytics?days=${range}`}
              aria-current={range === days ? "page" : undefined}
              className="rounded-lg px-3 py-1.5 aria-[current=page]:bg-foreground/10 aria-[current=page]:font-medium"
            >
              {range} days
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-surface/80 p-5">
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold">{stat.value.toLocaleString("en-US")}</p>
            <p className="mt-1 text-xs text-muted">{stat.note}</p>
          </div>
        ))}
      </div>

      <Card className="hover:translate-y-0">
        <h3 className="mb-6 font-semibold">Views per day</h3>
        <ViewsChart days={daily} />
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <BreakdownCard title="Where visitors came from" rows={referrers} />
        <BreakdownCard title="Devices" rows={devices} />
        <BreakdownCard title="Countries" rows={countries} />
      </div>
      <p className="text-sm text-muted">
        No cookies and no stored IP addresses. Country data is only available when hosted on Vercel.
      </p>
    </div>
  );
}
