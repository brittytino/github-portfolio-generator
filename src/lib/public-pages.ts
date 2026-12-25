import "server-only";

import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { after } from "next/server";

const SECOND_PASS_MS = 4000;

/** The cache tag on all of someone's public pages, whatever spelling of the address was visited. */
const publicTag = (username: string) => `portfolio:${username.toLowerCase()}`;

/**
 * Puts the tag on the page being rendered. Next.js tags pages by the address as it was typed, but
 * stores /%61da/resume.json as /ada/resume.json, so refreshing by address alone can miss a copy.
 */
export const tagPage = (username: string) =>
  unstable_cache(async () => true, ["public-page", publicTag(username)], { tags: [publicTag(username)], revalidate: 86400 })();

/**
 * Drops the CDN copies of someone's public pages. Runs twice: a visitor's request that read the
 * old data just before the change can finish, and store its page, just after the first pass.
 */
export function refreshPublicPages(username: string) {
  const names = new Set([username, username.toLowerCase()]);
  const refresh = () => {
    revalidateTag(publicTag(username), { expire: 0 });
    for (const name of names) {
      for (const page of ["", "/resume", "/resume.json", "/opengraph-image"]) {
        revalidatePath(`/${name}${page}`);
      }
    }
  };

  refresh();
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, SECOND_PASS_MS));
    refresh();
  });
}
