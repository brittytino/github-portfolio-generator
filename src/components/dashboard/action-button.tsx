"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

import type { ActionResult } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { Button, type ButtonProps } from "@/components/ui/button";

type ActionButtonProps = Omit<ButtonProps, "onClick"> & {
  action: () => Promise<ActionResult>;
  children: ReactNode;
};

export function ActionButton({ action, children, ...props }: ActionButtonProps) {
  const { pending, run } = useAction();
  return (
    <Button type="button" {...props} disabled={pending || props.disabled} onClick={() => run(action)}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {children}
    </Button>
  );
}
