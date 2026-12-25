import Link from "next/link";

import { Checklist } from "@/components/dashboard/checklist";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/dashboard";
import { getChecklist } from "@/lib/portfolio-view";
import {
  getPortfolioByUserId,
  getPortfolioViews,
  getProjectsByUserId,
  getUnreadCount
} from "@/lib/repositories";

export default async function OverviewPage() {
  const user = await requireUser();
  const [portfolio, projects, views, unread] = await Promise.all([
    getPortfolioByUserId(user.id),
    getProjectsByUserId(user.id),
    getPortfolioViews(user.id),
    getUnreadCount(user.id)
  ]);

  const checklist = getChecklist(user, projects);
  const done = checklist.filter((item) => item.done).length;
  const stats = [
    { label: "Status", value: portfolio?.is_published ? "Published" : "Draft", href: "/dashboard/deploy" },
    { label: "Total views", value: views.toLocaleString("en-US"), href: "/dashboard/analytics" },
    { label: "Unread messages", value: String(unread), href: "/dashboard/messages" },
    { label: "Projects", value: String(projects.length), href: "/dashboard/projects" }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
      <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link href={stat.href} className="block rounded-2xl border border-border bg-surface/80 p-5 hover:border-foreground/40">
              <p className="text-sm text-muted">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
            </Link>
          </li>
        ))}
      </ul>
      <Card className="hover:translate-y-0">
        <h3 className="text-lg font-semibold">
          {done === checklist.length ? "Your portfolio is complete" : `${done} of ${checklist.length} steps done`}
        </h3>
        <div className="mt-4">
          <Checklist items={checklist} />
        </div>
      </Card>
    </div>
  );
}
