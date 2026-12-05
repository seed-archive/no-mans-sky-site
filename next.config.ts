import { withSentryConfig } from "@sentry/nextjs/config";
import { readFileSync } from "node:fs";
import path from "node:path";

import type { NextConfig } from "next";

import { KINDS } from "./lib/archive/kinds";
import { DATABASE_PATH, TOOLS_PATH, toolPath } from "./lib/archive/paths";
import { TOOLS } from "./lib/archive/tools";
import { DEFAULT_LANGUAGE, LANGUAGES } from "./lib/i18n/languages";
import { BASE_PATH, LEGACY_HOST } from "./lib/site";

// The guides menu the generator writes: each group and its guides.
const MENU: { slug: string; pages: { slug: string }[] }[] = JSON.parse(
  readFileSync(
    path.join(process.cwd(), "lib/archive/statistics-menu.json"),
    "utf8",
  ),
);

type Move = { source: string; destination: string };

// The domain's root, the portal, and the pages of it this section used to serve.
const PORTAL = "https://seedarchive.gg";
const PORTAL_PAGES = ["privacy", "terms", "release-notes"];

// The section's icons, the archive's sprout, served from app/ under the prefix.
const ROOT_ICONS = ["favicon.ico", "icon.svg", "apple-icon.png"];

// The kinds of the Database and the languages, as alternatives of a pattern.
const KIND_PATTERN = KINDS.join("|");
const LANGUAGE_PATTERN = LANGUAGES.join("|");
// The game's name once more after the prefix, as outside links write it.
const STRAY = "no-man(?:'|%27)s-sky|no-mans-sky";

// A group of the guides or the tools became a divider of the menu only on
// 2026-12-06 (the owner, seed-archive/seed-archive#105): a page left its
// group's segment, /guides/<group>/<slug> to /guides/<slug> and
// /tools/<group>/<tool> to /tools/<tool>, and a group's own page went to its
// section's index. Where a group and a guide share a word (galaxies, systems,
// freighters) the address is the guide's page now, so it moves nowhere. The
// paths carry no language; the callers add it. The groups are those the
// addresses held then, fixed here: the menu's groups change without moving a
// page.
const OLD_GUIDE_GROUPS = [
  "galaxies",
  "systems",
  "stations",
  "planets",
  "multitools",
  "ships",
  "freighters",
  "exosuit",
  "exocraft",
  "creatures",
  "crafting",
];
const OLD_TOOL_GROUPS = ["ships", "finds", "recipes", "planets"];

function groupMoves(): Move[] {
  const pages = new Set(
    MENU.flatMap((group) => group.pages.map((p) => p.slug)),
  );
  return [
    {
      source: `/guides/:group(${OLD_GUIDE_GROUPS.join("|")})/:slug`,
      destination: "/guides/:slug",
    },
    {
      source: `/guides/:group(${OLD_GUIDE_GROUPS.filter((slug) => !pages.has(slug)).join("|")})`,
      destination: "/guides",
    },
    {
      source: `${TOOLS_PATH}/:group(${OLD_TOOL_GROUPS.join("|")})/:slug`,
      destination: `${TOOLS_PATH}/:slug`,
    },
    {
      source: `${TOOLS_PATH}/:group(${OLD_TOOL_GROUPS.join("|")})`,
      destination: TOOLS_PATH,
    },
  ];
}

// The paths that name a language and moved since 2026-11-24 (the owner): the
// catalog went under /database, a tool under /tools, and the groups' pages
// above. The language stays.
function languageMoves(): Move[] {
  return [
    // A list and a record apart: an empty `:rest*` would leave a trailing slash,
    // and Next.js would take a second hop to drop it.
    {
      source: `/:lang(${LANGUAGE_PATTERN})/:kind(${KIND_PATTERN})`,
      destination: `/:lang${DATABASE_PATH}/:kind`,
    },
    {
      source: `/:lang(${LANGUAGE_PATTERN})/:kind(${KIND_PATTERN})/:rest+`,
      destination: `/:lang${DATABASE_PATH}/:kind/:rest+`,
    },
    // The living frigates became the organic frigates, the site's word for
    // them, on 2026-11-24 (the owner): every old address of the tool.
    ...OLD_FRIGATE_PATHS.map((old) => ({
      source: `/:lang(${LANGUAGE_PATTERN})${old}`,
      destination: `/:lang${toolPath(FRIGATE_TOOL)}`,
    })),
    ...OLD_REFINER_PATHS.map((old) => ({
      source: `/:lang(${LANGUAGE_PATTERN})${old}`,
      destination: `/:lang${toolPath(CRAFTING_TOOL)}`,
    })),
    // Last, so an old tool path above that holds a group goes straight to its
    // tool.
    ...groupMoves().map(({ source, destination }) => ({
      source: `/:lang(${LANGUAGE_PATTERN})${source}`,
      destination: `/:lang${destination}`,
    })),
  ];
}

const FRIGATE_TOOL = "organic-frigate-finder";
const OLD_FRIGATE_PATHS = [
  "/living-frigate-finder",
  "/tools/living-frigate-finder",
  "/tools/ships/living-frigate-finder",
];

// The refiner recipes joined crafting by hand on one page on 2026-12-04 (the
// owner): every old address of the refiners' page.
const CRAFTING_TOOL = "crafting-recipes";
const OLD_REFINER_PATHS = [
  "/refiner-recipes",
  "/tools/refiner-recipes",
  "/tools/recipes/refiner-recipes",
];

// The old paths without a language, each to its page now, inside this section.
// Statistics became Guides on 2026-11-03; a guide's page, /guides/<slug>, needs
// no move of its own.
function guideMoves(): Move[] {
  const long = (slug: string) => `/guides/${slug}`;
  const guides = MENU.flatMap((group) => group.pages.map((page) => page.slug));
  return [
    { source: "/statistics", destination: "/guides" },
    // The guide was Station upgrade modules until 2026-11-05.
    ...["statistics", "guides"].map((root) => ({
      source: `/${root}/station-upgrades`,
      destination: long("technology-merchants"),
    })),
    // Frigate traits became a section of Frigates on 2026-11-07.
    ...[
      "/statistics/frigate-traits",
      "/guides/frigate-traits",
      "/guides/freighters/frigate-traits",
    ].map((source) => ({
      source,
      destination: `${long("frigates")}#frigate-traits`,
    })),
    // Excavation finds became the Fossil Collector's guide on 2026-11-11.
    ...[
      "/statistics/excavation-finds",
      "/guides/excavation-finds",
      "/guides/planets/excavation-finds",
    ].map((source) => ({ source, destination: long("fossil-collector") })),
    // Farming left the Quests for the Crafting guides on 2026-11-16 (the owner:
    // a header holds four questions, and farming answers "what pays best").
    { source: "/quests/farming", destination: long("farming") },
    // The tools moved under /tools on 2026-11-16 (the owner: a tool's address
    // and trail name its section, as a guide's and a quest's do).
    ...TOOLS.map((tool) => ({
      source: `/${tool.slug}`,
      destination: toolPath(tool.slug),
    })),
    ...OLD_FRIGATE_PATHS.map((source) => ({
      source,
      destination: toolPath(FRIGATE_TOOL),
    })),
    ...OLD_REFINER_PATHS.map((source) => ({
      source,
      destination: toolPath(CRAFTING_TOOL),
    })),
    // The catalog became the Database on 2026-11-24: /<kind>[/<id>] to
    // /database/<kind>[/<id>].
    {
      source: `/:kind(${KIND_PATTERN})`,
      destination: `${DATABASE_PATH}/:kind`,
    },
    {
      source: `/:kind(${KIND_PATTERN})/:rest+`,
      destination: `${DATABASE_PATH}/:kind/:rest+`,
    },
    ...guides.map((slug) => ({
      source: `/statistics/${slug}`,
      destination: long(slug),
    })),
    // Last, so an old path above that holds a group goes straight to its page.
    ...groupMoves(),
  ];
}

// Every redirect, in the order Next.js tries them. A path from outside this
// section (the old address, a path without the prefix) that names an old guide
// goes straight to the guide's page now, in one step, before the general rule
// that only adds the prefix.
function redirectList() {
  const moves = guideMoves();
  const legacy = { type: "host" as const, value: LEGACY_HOST };
  // Every page names its language since 2026-11-24 (D20), so an old address
  // goes straight to the English page, one redirect rather than two.
  const home = `${BASE_PATH}/${DEFAULT_LANGUAGE}`;
  const newSite = `${PORTAL}${home}`;
  return [
    // The section's icons at a domain's root, where Vercel's dashboard reads a
    // project's icon (from its primary domain, still the old address), first,
    // so neither the old-address rule nor the language rule sends them to a
    // page. On seedarchive.gg the portal serves the root, so visitors never get
    // here.
    ...ROOT_ICONS.flatMap((icon) => [
      ...(process.env.LEGACY_HOST_REDIRECT
        ? [
            {
              source: `/${icon}`,
              has: [legacy],
              destination: `${PORTAL}${BASE_PATH}/${icon}`,
              basePath: false as const,
              permanent: true,
            },
          ]
        : []),
      {
        source: `/${icon}`,
        destination: `${BASE_PATH}/${icon}`,
        basePath: false as const,
        permanent: true,
      },
    ]),
    // The legal pages belong to the portal since 2026-11-14 (D12), the release
    // notes since 2026-11-15 (D16): every old address of them, on any host,
    // straight to the portal's page.
    ...PORTAL_PAGES.flatMap((page) =>
      [`/${page}`, `${BASE_PATH}/${page}`].map((from) => ({
        source: from,
        destination: `${PORTAL}/${page}`,
        basePath: false as const,
        permanent: true,
      })),
    ),
    // The site from before the move: every path to the same page on the new
    // domain. Built in only when the deploy sets LEGACY_HOST_REDIRECT, so the
    // old address keeps working until seedarchive.gg answers.
    ...(process.env.LEGACY_HOST_REDIRECT
      ? [
          // The old home, with or without the prefix, to the section's home
          // itself: the rules below would add a slash and one more step.
          ...["/", BASE_PATH].map((from) => ({
            source: from,
            has: [legacy],
            destination: newSite,
            basePath: false as const,
            permanent: true,
          })),
          ...moves.flatMap(({ source, destination }) =>
            [source, `${BASE_PATH}${source}`].map((from) => ({
              source: from,
              has: [legacy],
              destination: `${newSite}${destination}`,
              basePath: false as const,
              permanent: true,
            })),
          ),
          {
            source: `${BASE_PATH}/:path*`,
            has: [legacy],
            destination: `${newSite}/:path*`,
            basePath: false as const,
            permanent: true,
          },
          {
            source: "/:path*",
            has: [legacy],
            destination: `${newSite}/:path*`,
            basePath: false as const,
            permanent: true,
          },
        ]
      : []),
    // The root becomes the page of Seed Archive itself once there is more than
    // one game, so it leads to this section only for now.
    {
      source: "/",
      destination: home,
      basePath: false as const,
      permanent: false,
    },
    // The section's own root names no language; the proxy never sees it, so
    // it goes to the English home here (D20).
    {
      source: BASE_PATH,
      destination: home,
      basePath: false as const,
      permanent: true,
    },
    // An old path without the prefix, straight to its page.
    ...moves.map(({ source, destination }) => ({
      source,
      destination: `${home}${destination}`,
      basePath: false as const,
      permanent: true,
    })),
    ...languageMoves().map(({ source, destination }) => ({
      source,
      destination: `${BASE_PATH}${destination}`,
      basePath: false as const,
      permanent: true,
    })),
    // Every other path without the prefix: the old links of the site and any
    // path written as text. Next.js prefixes only its own links (next/link,
    // redirect, router). /_vercel/ is Vercel's own (Web Analytics), and
    // /no-mans-sky.rsc is the data of the section's own home page, so neither
    // is redirected.
    {
      source: `/:path((?!${BASE_PATH.slice(1)}(?:[/.]|$)|_vercel/).+)`,
      destination: `${home}/:path`,
      basePath: false as const,
      permanent: true,
    },
    // The game's name once more after the prefix, as an outside link wrote it
    // (`/no-mans-sky/no-man's-sky/guides/…`, seen in the visits of 2026-11-18):
    // the stray segment goes, the rest stays.
    // The page's language comes with it in the same hop: kept when the path
    // names one, English when not (the proxy would add it in a second hop).
    ...[
      [`/:stray(${STRAY})`, `/${DEFAULT_LANGUAGE}`],
      [`/:stray(${STRAY})/:lang(${LANGUAGE_PATTERN})`, "/:lang"],
      [`/:stray(${STRAY})/:lang(${LANGUAGE_PATTERN})/:path+`, "/:lang/:path+"],
      [`/:stray(${STRAY})/:path+`, `/${DEFAULT_LANGUAGE}/:path+`],
    ].map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    })),
    // The old paths inside this section: without a language straight to the
    // English page (the proxy would add the language in a second step), with
    // one to the same language.
    ...moves.map(({ source, destination }) => ({
      source,
      destination: `/${DEFAULT_LANGUAGE}${destination}`,
      permanent: true,
    })),
    ...languageMoves().map(({ source, destination }) => ({
      source,
      destination,
      permanent: true,
    })),
  ];
}

const nextConfig: NextConfig = {
  basePath: BASE_PATH,
  // Pages read content/ and the translators' group files at run time, so Vercel
  // has to ship them.
  outputFileTracingIncludes: {
    "/**": ["./content/**", "./lib/i18n/statistics/*/*.json"],
  },
  async redirects() {
    return redirectList();
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  webpack: {
    automaticVercelMonitors: false,
  },
});
