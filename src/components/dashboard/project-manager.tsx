"use client";

import { ArrowDown, ArrowUp, EyeOff, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";

import { deleteProjectAction, reorderProjectsAction, syncStarsAction, upsertProjectAction } from "@/app/actions";
import { ActionButton } from "@/components/dashboard/action-button";
import { ActionForm } from "@/components/dashboard/action-form";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { moveItem } from "@/lib/utils";
import type { ProjectRecord } from "@/types/db";

function ProjectForm({ project, onSaved }: { project?: ProjectRecord; onSaved: () => void }) {
  const id = project?.id ?? "new";
  const field = (name: string, label: string, value?: string | null, placeholder?: string) => (
    <div className="grid gap-2">
      <Label htmlFor={`${name}-${id}`}>{label}</Label>
      <Input id={`${name}-${id}`} name={name} defaultValue={value ?? ""} placeholder={placeholder} required={name === "title"} />
    </div>
  );
  const check = (name: string, label: string, checked?: boolean) => (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={checked} className="h-4 w-4 accent-[hsl(var(--primary))]" />
      {label}
    </label>
  );

  return (
    <ActionForm action={upsertProjectAction} submitLabel="Save project" className="mt-4 grid gap-4" onSaved={onSaved}>
      {project ? <input type="hidden" name="id" value={project.id} /> : null}
      {field("title", "Title", project?.title, "Portfolio Platform")}
      <div className="grid gap-2">
        <Label htmlFor={`description-${id}`}>Description</Label>
        <Textarea id={`description-${id}`} name="description" defaultValue={project?.description ?? ""} maxLength={1000} placeholder="What it does, who it is for, and what you did" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {field("github_url", "GitHub link", project?.github_url, "https://github.com/…")}
        {field("live_url", "Live link", project?.live_url, "https://…")}
        {field("image_url", "Screenshot link", project?.image_url, "https://…/screenshot.png")}
        {field("tech_stack", "Technologies, separated by commas", project?.tech_stack?.join(", "), "Next.js, TypeScript")}
      </div>
      <div className="flex flex-wrap gap-6">
        {check("is_featured", "Feature at the top", project?.is_featured)}
        {check("is_hidden", "Hide from portfolio", project?.is_hidden)}
      </div>
    </ActionForm>
  );
}

export function ProjectManager({ projects }: { projects: ProjectRecord[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const { pending, run } = useAction();
  const close = () => setEditing(null);

  function move(index: number, offset: number) {
    run(() => reorderProjectsAction(moveItem(projects.map((project) => project.id), index, offset)));
  }

  return (
    <Card className="hover:translate-y-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Projects</h2>
          <p className="mt-1 text-sm text-muted">Shown in this order. Featured projects always come first.</p>
        </div>
        <div className="flex gap-2">
          <ActionButton action={syncStarsAction} variant="secondary" size="sm">
            Refresh stars
          </ActionButton>
          <Button size="sm" onClick={() => setEditing(editing === "new" ? null : "new")}>
            <Plus className="mr-2 h-4 w-4" />
            Add project
          </Button>
        </div>
      </div>

      {editing === "new" ? <ProjectForm onSaved={close} /> : null}

      <ul className="mt-6 space-y-3">
        {projects.length === 0 ? (
          <li className="text-sm text-muted">No projects yet. Add one, or import from GitHub below.</li>
        ) : null}
        {projects.map((project, index) => (
          <li key={project.id} className="rounded-2xl border border-border bg-surface/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1 basis-60">
                <p className="flex items-center gap-2 font-medium">
                  <span className="truncate">{project.title}</span>
                  {project.is_featured ? <Star className="h-4 w-4 shrink-0 fill-primary text-primary" aria-label="Featured" /> : null}
                  {project.is_hidden ? <EyeOff className="h-4 w-4 shrink-0 text-muted" aria-label="Hidden" /> : null}
                </p>
                <p className="truncate text-sm text-muted">{project.description || "No description"}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" aria-label={`Move ${project.title} up`} disabled={pending || index === 0} onClick={() => move(index, -1)}>
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" aria-label={`Move ${project.title} down`} disabled={pending || index === projects.length - 1} onClick={() => move(index, 1)}>
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" aria-label={`Edit ${project.title}`} aria-expanded={editing === project.id} onClick={() => setEditing(editing === project.id ? null : project.id)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${project.title}`}
                  disabled={pending}
                  onClick={() => {
                    if (window.confirm(`Delete "${project.title}"? This cannot be undone.`)) {
                      run(() => deleteProjectAction(project.id));
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {editing === project.id ? <ProjectForm project={project} onSaved={close} /> : null}
          </li>
        ))}
      </ul>
    </Card>
  );
}
