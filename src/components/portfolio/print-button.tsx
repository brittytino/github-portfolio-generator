"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 items-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white hover:bg-neutral-800"
    >
      <Printer className="h-4 w-4" />
      Print or save as PDF
    </button>
  );
}
