export const SOCIALS = [
  { key: "github", label: "GitHub", placeholder: "https://github.com/you" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/you" },
  { key: "website", label: "Website", placeholder: "https://you.dev" },
  { key: "twitter", label: "X / Twitter", placeholder: "https://x.com/you" },
  { key: "mastodon", label: "Mastodon", placeholder: "https://mastodon.social/@you" },
  { key: "bluesky", label: "Bluesky", placeholder: "https://bsky.app/profile/you" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@you" },
  { key: "devto", label: "DEV", placeholder: "https://dev.to/you" },
  { key: "medium", label: "Medium", placeholder: "https://medium.com/@you" },
  { key: "stackoverflow", label: "Stack Overflow", placeholder: "https://stackoverflow.com/users/…" },
  { key: "leetcode", label: "LeetCode", placeholder: "https://leetcode.com/you" },
  { key: "dribbble", label: "Dribbble", placeholder: "https://dribbble.com/you" }
] as const;

/** `resume` is stored alongside the social links but has its own section. */
export const LINK_KEYS = [...SOCIALS.map((social) => social.key), "resume"] as const;

export type LinkKey = (typeof LINK_KEYS)[number];
