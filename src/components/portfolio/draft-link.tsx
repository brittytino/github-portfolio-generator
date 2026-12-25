"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useSignedInHint } from "@/components/shared/signed-in-hint";

/** For owners who open the public address of their own draft. */
export function DraftLink() {
  const username = usePathname().split("/")[1];
  return useSignedInHint() ? (
    <Link
      href={`/${username}/preview`}
      prefetch={false}
      className="inline-flex h-11 items-center rounded-2xl border border-border px-5 text-sm font-medium"
    >
      Preview my draft
    </Link>
  ) : null;
}
