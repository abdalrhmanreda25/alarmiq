/**
 * Facts used across the site. Change them here only.
 */
export const site = {
  name: "Alarmiq",
  /** Shown in the policy, the terms, the deletion page and support. */
  contactEmail: "abdalrhamanreda4@gmail.com",
  /** Copyright holder shown in the footer. */
  owner: "Abdalrhman Reda",
  playUrl: "https://play.google.com/store/apps/details?id=com.alarmiq.app",
  appStoreUrl: "https://apps.apple.com/app/alarmiq/id6797606606",
};

/**
 * The full public address, set when building for production, for example
 * NEXT_PUBLIC_SITE_URL=https://example.com or https://user.github.io/alarmiq.
 * On Vercel it can be left out: Vercel provides the production domain.
 */
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000")
).replace(/\/+$/, "");

/** The folder part of the address, when the site is not at a domain root. */
export const basePath = new URL(siteUrl).pathname.replace(/\/+$/, "");
