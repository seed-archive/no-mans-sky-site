// Seed Archive serves each game under its own section of one domain:
// seedarchive.gg/no-mans-sky/… This app is the No Man's Sky section. Next.js
// prefixes its own links (next/link, redirect, router) with it; a raw path
// written into HTML or a stylesheet does not get it (see next.config.ts).
export const BASE_PATH = "/no-mans-sky";

// The port `next dev` serves this section on locally (the archive's rule on
// local ports: No Man's Sky takes 5010).
const DEV_PORT = 5010;

// The section's own address, its prefix included: `NEXT_PUBLIC_BASE_URL`, or
// the local `next dev` when no environment sets it. Every absolute link the site
// writes (the sitemap, robots, a trail as a search engine reads it) starts here.
export function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_BASE_URL ??
    `http://localhost:${DEV_PORT}${BASE_PATH}`
  );
}

// The address the site had before the move to seedarchive.gg.
export const LEGACY_HOST = "atlas-archive-tau.vercel.app";

// The one counter of the whole of Seed Archive, in the portal's Vercel project
// (the portal's docs/analytics.md): its script and its events go to this path at
// the domain's root, which the portal serves, so every section counts in one place.
export const SHARED_ANALYTICS = "/933b9afd1a52216d";
