import "server-only";

const REPO_CACHE_TTL_MS = 60_000;
const MAX_PAGES = 5;

export type GitHubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  fork: boolean;
  archived: boolean;
  private: boolean;
};

export type GitHubProfile = {
  name: string | null;
  bio: string | null;
  location: string | null;
  blog: string | null;
  company: string | null;
  twitter_username: string | null;
};

type RepoCache = Map<string, { data: GitHubRepo[]; expiresAt: number }>;
const globalCache = globalThis as typeof globalThis & { __playfolioRepoCache?: RepoCache };
const repoCache: RepoCache = (globalCache.__playfolioRepoCache ??= new Map());

export class GitHubError extends Error {}

async function githubFetch<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch(`${process.env.GITHUB_API_URL || "https://api.github.com"}${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json"
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000)
  });

  if (response.status === 401) {
    throw new GitHubError("Your GitHub session expired. Sign out and back in.");
  }
  if (response.status === 403 || response.status === 429) {
    throw new GitHubError("GitHub's rate limit was reached. Try again in a few minutes.");
  }
  if (!response.ok) {
    throw new GitHubError(`GitHub returned an error (${response.status}).`);
  }
  return (await response.json()) as T;
}

export async function getGitHubRepos(
  accessToken: string,
  { fresh = false } = {}
): Promise<GitHubRepo[]> {
  const now = Date.now();
  for (const [key, value] of repoCache) {
    if (value.expiresAt <= now) repoCache.delete(key);
  }

  const cached = repoCache.get(accessToken);
  if (cached && !fresh) {
    return cached.data;
  }

  const repos: GitHubRepo[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = await githubFetch<GitHubRepo[]>(
      `/user/repos?per_page=100&sort=updated&page=${page}`,
      accessToken
    );
    repos.push(
      ...batch.map((repo) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description,
        html_url: repo.html_url,
        homepage: repo.homepage,
        language: repo.language,
        topics: repo.topics ?? [],
        stargazers_count: repo.stargazers_count,
        fork: repo.fork,
        archived: repo.archived,
        private: repo.private
      }))
    );
    if (batch.length < 100) break;
  }

  repoCache.set(accessToken, { data: repos, expiresAt: now + REPO_CACHE_TTL_MS });
  return repos;
}

export function getGitHubProfile(accessToken: string) {
  return githubFetch<GitHubProfile>("/user", accessToken);
}
