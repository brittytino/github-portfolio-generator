"use client";

import { BarChart3, Briefcase, Brush, FolderGit2, Inbox, LayoutDashboard, Rocket, ScrollText, Settings, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const links = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Background", href: "/dashboard/background", icon: Briefcase },
  { label: "Projects", href: "/dashboard/projects", icon: FolderGit2 },
  { label: "Design", href: "/dashboard/themes", icon: Brush },
  { label: "Publish and share", href: "/dashboard/deploy", icon: Rocket },
  { label: "Messages", href: "/dashboard/messages", icon: Inbox },
  { label: "Resume", href: "/dashboard/resume", icon: ScrollText },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings }
];

export function DashboardSidebar({ unread }: { unread: number }) {
  const pathname = usePathname();

  return (
    <aside className="glass h-fit min-w-0 lg:sticky lg:top-8 rounded-3xl border border-border bg-surface/75 p-4 shadow-[0_8px_28px_rgba(2,6,23,0.10)] backdrop-blur-xl dark:shadow-[0_8px_30px_rgba(0,0,0,0.45)]">
      <p className="mb-4 hidden px-4 text-xs font-bold uppercase tracking-wider text-muted lg:block">Workspace</p>
      <nav className="flex gap-1 overflow-x-auto lg:block lg:space-y-1">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              prefetch={false}
              className={cn(
                "group relative flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all",
                isActive
                  ? "bg-primary/10 text-foreground shadow-sm"
                  : "text-muted hover:bg-foreground/5 hover:text-foreground"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 h-1/2 w-[3px] -translate-y-1/2 rounded-r-full bg-primary hidden lg:block" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  isActive ? "text-primary" : "text-muted group-hover:text-foreground"
                )}
              />
              {link.label}
              {link.href === "/dashboard/messages" && unread > 0 ? (
                <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
