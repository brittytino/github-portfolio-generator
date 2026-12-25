import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { buildPortfolioView } from "@/lib/portfolio-view";
import { getPortfolioByUserId, getProjectsByUserId, getUserByUsername } from "@/lib/repositories";

export function portfolioTag(username: string) {
  return `portfolio:${username.toLowerCase()}`;
}

/** The published portfolio, or null when it is a draft or does not exist. */
export const getPublishedView = cache((username: string) => {
  const normalized = username.toLowerCase();
  return unstable_cache(
    async () => {
      const user = await getUserByUsername(normalized);
      if (!user) return null;

      const portfolio = await getPortfolioByUserId(user.id);
      if (!portfolio?.is_published) return null;

      return buildPortfolioView({
        user,
        portfolio,
        projects: await getProjectsByUserId(user.id)
      });
    },
    [`published-view-v2:${normalized}`],
    { revalidate: 120, tags: [portfolioTag(normalized)] }
  )();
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
