import { NextAuthOptions, getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import GitHubProvider from "next-auth/providers/github";

import { sql } from "@/lib/db";
import { refreshPublicPages } from "@/lib/public-pages";

const githubClientId = process.env.GITHUB_ID;
const githubClientSecret = process.env.GITHUB_SECRET;

if (!githubClientId || !githubClientSecret) {
  console.warn(
    "[auth] GitHub OAuth credentials are missing. Configure GITHUB_ID and GITHUB_SECRET in Vercel project environment variables."
  );
}

export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: githubClientId ?? "missing-github-client-id",
      clientSecret: githubClientSecret ?? "missing-github-client-secret",
      authorization: {
        params: {
          // Public data only. Set GITHUB_OAUTH_SCOPE="read:user user:email repo" to also
          // list private repositories (GitHub has no read-only scope for those).
          scope: process.env.GITHUB_OAUTH_SCOPE || "read:user user:email"
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async signIn({ profile, user }) {
      if (!profile) {
        return true;
      }

      const githubProfile = profile as {
        id?: string | number;
        login?: string;
        avatar_url?: string;
        bio?: string;
      };

      const githubId = String(githubProfile.id ?? "");
      const username = githubProfile.login ?? user.name ?? githubId;
      const avatarUrl =
        user.image ??
        githubProfile.avatar_url ??
        "https://avatars.githubusercontent.com/u/583231";

      try {
        const before = await sql<{ username: string; avatar_url: string }>`
          select username, avatar_url from users where github_id = ${githubId}
        `;

        // GitHub logins can be renamed and reused. The person signing in holds this
        // login now, so release it from any older account that still has it.
        await sql`
          update users set username = username || '-' || github_id
          where lower(username) = ${username.toLowerCase()} and github_id <> ${githubId}
        `;

        // Name, bio and email are only seeded once: later sign-ins must not
        // overwrite what the user edited in the dashboard.
        await sql`
          insert into users (github_id, username, name, bio, avatar_url, email)
          values (${githubId}, ${username}, ${user.name ?? username}, ${
            githubProfile.bio ?? ""
          }, ${avatarUrl}, ${user.email})
          on conflict (github_id) do update set
            username = excluded.username,
            avatar_url = excluded.avatar_url
        `;

        await sql`
          insert into portfolios (user_id, theme, is_published)
          select id, 'midnight-inferno', false from users where github_id = ${githubId}
          on conflict (user_id) do nothing
        `;

        if (before[0]?.username !== username || before[0].avatar_url !== avatarUrl) {
          refreshPublicPages(username);
          if (before[0]) refreshPublicPages(before[0].username);
        }

        return true;
      } catch (error) {
        console.error("[auth] Failed to persist GitHub user to database.", {
          githubId,
          username,
          error
        });

        return "/auth/error?reason=database_setup";
      }
    },
    async jwt({ token, account, profile }) {
      if (account?.access_token) {
        token.accessToken = account.access_token;
      }

      if (profile) {
        const githubProfile = profile as { id?: string | number; login?: string };
        token.githubId = String(githubProfile.id ?? "");
        token.username = githubProfile.login;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.username = (token.username as string) ?? session.user.name ?? "";
        session.user.githubId = (token.githubId as string) ?? "";
      }
      return session;
    }
  },
  pages: {
    signIn: "/",
    error: "/auth/error"
  }
};

export const auth = cache(() => getServerSession(authOptions));

/** GitHub token from the encrypted cookie. Not part of the session, so browsers never see it. */
export async function getGitHubToken() {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const token = await getToken({
    req: {
      cookies: Object.fromEntries(cookieStore.getAll().map(({ name, value }) => [name, value])),
      headers: Object.fromEntries(headerStore)
    } as unknown as Parameters<typeof getToken>[0]["req"]
  });
  return token?.accessToken ?? null;
}
