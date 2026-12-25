"use client";

import { Download, Loader2, Upload } from "lucide-react";
import { signOut } from "next-auth/react";
import { useRef, useState } from "react";

import { deleteAccountAction, restoreBackupAction } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const downloads = [
  { format: "backup", label: "Backup (JSON)", hint: "Restore it here or on another Playfolio site" },
  { format: "html", label: "Static website (HTML)", hint: "Host it free on GitHub Pages" },
  { format: "readme", label: "GitHub profile README", hint: "For the repository named after you" },
  { format: "resume", label: "JSON Resume", hint: "Open format many resume tools read" }
];

export function DataControls({ username }: { username: string }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmation, setConfirmation] = useState("");
  const { pending, run } = useAction();

  async function restore(file: File) {
    if (window.confirm("Replace your current profile, projects, design and settings with this backup?")) {
      const json = await file.text();
      run(() => restoreBackupAction(json));
    }
  }

  return (
    <>
      <Card className="hover:translate-y-0">
        <h2 className="text-xl font-semibold">Your data</h2>
        <p className="mt-1 text-sm text-muted">Take everything with you whenever you like.</p>
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {downloads.map((item) => (
            <li key={item.format}>
              <a href={`/api/export/${item.format}`} download className="flex items-center gap-3 rounded-xl border border-border p-4 hover:border-foreground/40">
                <Download className="h-4 w-4 shrink-0" />
                <span>
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="block text-sm text-muted">{item.hint}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Backup file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void restore(file);
          }}
        />
        <Button variant="secondary" className="mt-4" disabled={pending} onClick={() => fileInput.current?.click()}>
          {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
          Restore a backup
        </Button>
      </Card>

      <Card className="border-red-500/40 hover:translate-y-0">
        <h2 className="text-xl font-semibold">Delete account</h2>
        <p className="mt-1 text-sm text-muted">
          Permanently removes your portfolio, projects, messages and analytics. Your GitHub account is not affected.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="grid gap-2">
            <Label htmlFor="confirm-delete">Type {username} to confirm</Label>
            <Input id="confirm-delete" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" />
          </div>
          <Button
            variant="secondary"
            className="border-red-500/60 text-red-500"
            disabled={pending || confirmation.toLowerCase() !== username.toLowerCase()}
            onClick={() => run(() => deleteAccountAction(confirmation), () => void signOut({ callbackUrl: "/" }))}
          >
            Delete my account
          </Button>
        </div>
      </Card>
    </>
  );
}
