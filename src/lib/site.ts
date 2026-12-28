export const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || "https://playfolio.tinobritty.in"
).replace(/\/+$/, "");

export const siteHost = siteUrl.replace(/^https?:\/\//, "");
