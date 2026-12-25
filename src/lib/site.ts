export const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || "https://portfolio.tinobritty.in"
).replace(/\/+$/, "");

export const siteHost = siteUrl.replace(/^https?:\/\//, "");
