import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      username: string;
      githubId: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    /** Server-side only: read it with getGitHubToken(), never copy it to the session. */
    accessToken?: string;
    username?: string;
    githubId?: string;
  }
}
