"use client";

import { Loader2 } from "lucide-react";
import type { FormEvent, ReactNode } from "react";

import type { ActionResult } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";

type ActionFormProps = {
  action: (formData: FormData) => Promise<ActionResult>;
  submitLabel: string;
  className?: string;
  onSaved?: () => void;
  children: ReactNode;
};

/** Uses onSubmit rather than `action`, which would clear the fields when validation fails. */
export function ActionForm({ action, submitLabel, className, onSaved, children }: ActionFormProps) {
  const { pending, run } = useAction();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    run(() => action(formData), onSaved);
  }

  return (
    <form onSubmit={onSubmit} className={className}>
      {children}
      <Button type="submit" className="w-fit" disabled={pending}>
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {submitLabel}
      </Button>
    </form>
  );
}
