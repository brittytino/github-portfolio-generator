import "server-only";

import { cache } from "react";

import { auth } from "@/lib/auth";
import { buildPortfolioView } from "@/lib/portfolio-view";
import { tagPage } from "@/lib/public-pages";
import { getPortfolioByUserId, getProjectsByUserId, getUserByUsername } from "@/lib/repositories";

/** Letters, digits and hyphens. Slightly looser than GitHub, whose released logins get a suffix here. */
export function isGitHubUsername(value: string) {
  return /^[a-z\d][a-z\d-]{0,60}$/i.test(value);
}

/**
 * The published portfolio, or null when it is a draft or does not exist.
 * The pages using it are built once and served from the CDN until refreshPublicPages runs.
 */
export const getPublishedView = cache(async (username: string) => {
  // Bots probe paths such as /wp-login.php. Those never need the database.
  if (!isGitHubUsername(username)) return null;
  await tagPage(username);

  const user = await getUserByUsername(username);
  // Only these two spellings are refreshed after an edit, so no other one may be cached with data.
  if (!user || ![user.username, user.username.toLowerCase()].includes(username)) return null;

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
