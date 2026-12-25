import "server-only";

import { cache } from "react";

import { auth } from "@/lib/auth";
import { buildPortfolioView } from "@/lib/portfolio-view";
import { getPortfolioByUserId, getProjectsByUserId, getUserByUsername } from "@/lib/repositories";

/**
 * The published portfolio, or null when it is a draft or does not exist.
 * Read fresh on every request: a cached copy could outlive an unpublish or a hidden section.
 */
export const getPublishedView = cache(async (username: string) => {
  const user = await getUserByUsername(username);
  if (!user) return null;

  const portfolio = await getPortfolioByUserId(user.id);
  if (!portfolio?.is_published) return null;

  return buildPortfolioView({ user, portfolio, projects: await getProjectsByUserId(user.id) });
});

/** The signed-in owner's current data, draft or not. Null for anyone else. */
export async function getOwnerView(username: string) {
  const session = await auth();
  if (!session?.user?.githubId) return null;

  const user = await getUserByUsername(username);
  if (!user || user.github_id !== session.user.githubId) return null;

  const [portfolio, projects] = await Promise.all([
    getPortfolioByUserId(user.id),
    getProjectsByUserId(user.id)
  ]);
  return {
    view: buildPortfolioView({ user, portfolio, projects }),
    isPublished: Boolean(portfolio?.is_published)
  };
}
