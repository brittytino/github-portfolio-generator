import { createHash } from "node:crypto";

export function getClientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

/**
 * Pseudonymous visitor id. The raw IP is never stored, and including the date
 * means the same visitor cannot be followed from one day to the next.
 */
export function hashVisitor(headers: Headers, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  return createHash("sha256")
    .update(
      [process.env.NEXTAUTH_SECRET ?? "", day, getClientIp(headers), headers.get("user-agent") ?? ""].join("|")
    )
    .digest("hex")
    .slice(0, 32);
}

export function isBot(userAgent: string | null) {
  return (
    !userAgent ||
    /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python-requests/i.test(userAgent)
  );
}

export function getDevice(userAgent: string | null) {
  if (/ipad|tablet|android(?!.*mobile)/i.test(userAgent ?? "")) return "Tablet";
  if (/mobi|iphone|ipod|android/i.test(userAgent ?? "")) return "Mobile";
  return "Desktop";
}

/** Host of an external referrer, or null for direct and same-site visits. */
export function getReferrerHost(referrer: unknown, ownHost: string | null) {
  if (typeof referrer !== "string" || !referrer) return null;
  try {
    const host = new URL(referrer).host.replace(/^www\./, "").slice(0, 100);
    return host && host !== ownHost?.replace(/^www\./, "") ? host : null;
  } catch {
    return null;
  }
}
