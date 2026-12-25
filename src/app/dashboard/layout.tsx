import type { Metadata } from "next";

import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { DashboardTopbar } from "@/components/shared/dashboard-topbar";
import { requireUser } from "@/lib/dashboard";
import { getUnreadCount } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const unread = await getUnreadCount(user.id);

  return (
    <div className="container py-8">
      <DashboardTopbar
        username={user.username}
        displayName={user.name}
        avatarUrl={user.avatar_url}
      />
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <DashboardSidebar unread={unread} />
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
