"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState } from "react";

import { useSignedInHint } from "@/components/shared/signed-in-hint";
import { cn } from "@/lib/utils";

/** Sign in, or straight to the dashboard for people who already have. */
export function StartButton({ className, label = "Start with GitHub" }: { className?: string; label?: string }) {
  const signedIn = useSignedInHint();
  const [loading, setLoading] = useState(false);
  const style = cn(
    "inline-flex h-14 items-center justify-center gap-3 rounded-2xl border-b-[6px] border-black/35 px-7 text-lg font-bold transition-transform hover:-translate-y-0.5 active:translate-y-1 active:border-b-2",
    className
  );

  if (signedIn) {
    return (
      <Link href="/dashboard" prefetch={false} className={style}>
        Go to dashboard
      </Link>
    );
  }
  return (
    <button
      type="button"
      disabled={loading}
      onClick={() => {
        setLoading(true);
        void signIn("github", { callbackUrl: "/dashboard" });
      }}
      className={style}
    >
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6 fill-current">
          <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.2 4.8 18.200 5.100 18.200 5.100c.6 1.600.2 2.800.1 3.100.8.8 1.200 1.900 1.200 3.100 0 4.400-2.700 5.400-5.300 5.700.4.4.8 1.100.8 2.200v3.100c0 .3.2.7.8.6A11.500 11.500 0 0 0 12 .5z" />
        </svg>
      )}
      {label}
    </button>
  );
}
