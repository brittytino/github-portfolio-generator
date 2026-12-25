import "server-only";

import { revalidatePath } from "next/cache";
import { after } from "next/server";

const SECOND_PASS_MS = 4000;

/**
 * Drops the CDN copies of someone's public pages. Runs twice: a visitor's request that read the
 * old data just before the change can finish, and store its page, just after the first pass.
 */
export function refreshPublicPages(username: string) {
  const names = new Set([username, username.toLowerCase()]);
  const refresh = () => {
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
