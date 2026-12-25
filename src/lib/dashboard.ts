import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { getUserByGithubId } from "@/lib/repositories";

/** The signed-in user, or a redirect home. Shared by the dashboard layout and its pages. */
export const requireUser = cache(async () => {
  const session = await auth();
  const user = session?.user?.githubId ? await getUserByGithubId(session.user.githubId) : null;
  if (!user) {
    redirect("/");
  }
  return user;
});
