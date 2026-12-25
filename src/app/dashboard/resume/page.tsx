import Link from "next/link";

import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/dashboard";

export default async function ResumePage() {
  const user = await requireUser();

  return (
    <Card className="hover:translate-y-0">
      <h2 className="text-xl font-semibold">Resume</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Built from your profile, background and projects in a plain layout that applicant tracking systems can
        read. Open it and choose “Print or save as PDF”.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/${user.username}/preview/resume`}
          prefetch={false}
          target="_blank"
          className="inline-flex h-11 items-center rounded-2xl bg-primary px-5 text-sm font-medium text-primary-foreground"
        >
          Open resume
        </Link>
        <a href="/api/export/resume" download className="inline-flex h-11 items-center rounded-2xl border border-border px-5 text-sm font-medium">
          Download JSON Resume
        </a>
      </div>
      <p className="mt-6 text-sm text-muted">
        To link it from your portfolio, turn on “Link to my generated resume” in{" "}
        <Link href="/dashboard/settings" className="underline underline-offset-4">
          Settings
        </Link>
        .
      </p>
    </Card>
  );
}
