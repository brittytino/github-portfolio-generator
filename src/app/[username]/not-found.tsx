import Link from "next/link";

import { DraftLink } from "@/components/portfolio/draft-link";

export default function PortfolioNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="text-2xl font-semibold">Portfolio not found</h1>
        <p className="mt-2 text-sm text-muted">This portfolio may be private or the username does not exist.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex h-11 items-center rounded-2xl bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            Back to home
          </Link>
          <DraftLink />
        </div>
      </div>
    </main>
  );
}
