"use client";

import { useCallback, useTransition } from "react";
import { toast } from "sonner";

import type { ActionResult } from "@/app/actions";

/** Runs a server action, shows its result as a toast and reports whether it worked. */
export function useAction() {
  const [pending, startTransition] = useTransition();

  const run = useCallback(
    (action: () => Promise<ActionResult>, onSuccess?: () => void) => {
      startTransition(async () => {
        try {
          const result = await action();
          if (result.ok) {
            toast.success(result.message);
            onSuccess?.();
          } else {
            toast.error(result.message);
          }
        } catch {
          toast.error("Could not reach the server. Check your connection and try again.");
        }
      });
    },
    [startTransition]
  );

  return { pending, run };
}
