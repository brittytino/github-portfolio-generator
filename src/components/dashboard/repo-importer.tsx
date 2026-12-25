"use client";

import { Loader2, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { importGitHubReposAction } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import type { GitHubRepo } from "@/lib/github";

const REPOS_PER_PAGE = 10;
const MAX_SELECTED = 50;

export function RepoImporter({ importedGithubUrls }: { importedGithubUrls: string[] }) {
  const [repos, setRepos] = useState<GitHubRepo[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [showForks, setShowForks] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const { pending, run } = useAction();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github/repos", { signal: controller.signal })
      .then(async (response) => {
        const data = (await response.json()) as { repos?: GitHubRepo[]; error?: string };
        if (!response.ok || !data.repos) {
          throw new Error(data.error);
        }
        setRepos(data.repos);
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setLoadError(error.message || "Could not load GitHub repositories.");
        }
      });
    return () => controller.abort();
  }, []);

  const imported = useMemo(() => new Set(importedGithubUrls), [importedGithubUrls]);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (repos ?? []).filter(
      (repo) =>
        (showForks || !repo.fork) &&
        [repo.name, repo.description, repo.language, ...repo.topics].join(" ").toLowerCase().includes(needle)
    );
  }, [repos, query, showForks]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / REPOS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * REPOS_PER_PAGE, currentPage * REPOS_PER_PAGE);

  return (
    <Card className="space-y-4 hover:translate-y-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Import from GitHub</h3>
          <p className="mt-1 text-sm text-muted">Choose repositories, then import them together.</p>
        </div>
        <Button
          size="sm"
          disabled={pending || selected.length === 0}
          onClick={() => run(() => importGitHubReposAction(selected), () => setSelected([]))}
        >
          {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Import {selected.length || ""} selected
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Input
          type="search"
          aria-label="Search repositories"
          placeholder="Search by name, language or topic"
          className="max-w-md"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showForks} onChange={(event) => setShowForks(event.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
          Include forks
        </label>
      </div>

      {loadError ? (
        <p role="alert" className="text-sm text-red-500">{loadError}</p>
      ) : repos === null ? (
        <p className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading repositories
        </p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-muted">No repositories match.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {visible.map((repo) => {
            const isImported = imported.has(repo.html_url);
            const isSelected = selected.includes(repo.id);
            return (
              <li key={repo.id}>
                <label className="flex h-full cursor-pointer items-start gap-3 rounded-2xl border border-border bg-surface/70 p-4 has-[:checked]:border-primary has-[:disabled]:cursor-default has-[:disabled]:opacity-60">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]"
                    checked={isImported || isSelected}
                    disabled={isImported || pending || (!isSelected && selected.length >= MAX_SELECTED)}
                    onChange={() =>
                      setSelected((current) =>
                        isSelected ? current.filter((id) => id !== repo.id) : [...current, repo.id]
                      )
                    }
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{repo.name}</span>
                    <span className="mt-1 line-clamp-2 text-sm text-muted">{repo.description || "No description"}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" /> {repo.stargazers_count}
                      </span>
                      {[repo.language, repo.private && "Private", repo.archived && "Archived", isImported && "Imported"]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 ? (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} className="pt-2" />
      ) : null}
    </Card>
  );
}
