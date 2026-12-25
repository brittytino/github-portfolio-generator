import { NextResponse } from "next/server";

import { getGitHubToken } from "@/lib/auth";
import { getGitHubRepos, GitHubError } from "@/lib/github";

export async function GET() {
  const token = await getGitHubToken();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    return NextResponse.json({ repos: await getGitHubRepos(token) });
  } catch (error) {
    console.error("[github] Failed to fetch repositories", error);
    const message = error instanceof GitHubError ? error.message : "Could not reach GitHub.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
