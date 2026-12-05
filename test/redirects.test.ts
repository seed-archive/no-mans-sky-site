import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { prepareDestination } from "next/dist/shared/lib/router/utils/prepare-destination";
import { afterEach, describe, expect, it, vi } from "vitest";

import nextConfig from "../next.config";
import menu from "../lib/archive/statistics-menu.json";
import { BASE_PATH, LEGACY_HOST } from "../lib/site";

// A group of the guides or the tools is a divider only (seed-archive/seed-archive#105): every old address of a page
// under a group and of a group's own page leads to its page now in one 308, its language kept. The redirects are
// followed as Next.js matches them: in order, the section's prefix added to every rule that does not opt out of it.

type Redirect = Awaited<
  ReturnType<NonNullable<typeof nextConfig.redirects>>
>[number];

async function redirects(): Promise<Redirect[]> {
  return nextConfig.redirects!();
}

// Where the first matching rule sends `path` (with the prefix, as the browser asks for it), or none.
function hop(list: Redirect[], path: string, host?: string) {
  for (const rule of list) {
    const prefixed = rule.basePath !== false;
    const hosts = (rule.has ?? [])
      .filter((one) => one.type === "host")
      .map((one) => one.value);
    if (hosts.length && !hosts.includes(host ?? "")) {
      continue;
    }
    const source = prefixed
      ? `${BASE_PATH}${rule.source === "/" ? "" : rule.source}`
      : rule.source;
    const params = getPathMatch(source, {
      strict: true,
      removeUnnamedParams: true,
    })(path);
    if (!params) {
      continue;
    }
    const destination =
      prefixed && rule.destination.startsWith("/")
        ? `${BASE_PATH}${rule.destination}`
        : rule.destination;
    // `newUrl` is the path alone; another host's address keeps its origin.
    const { newUrl, parsedDestination } = prepareDestination({
      appendParamsToQuery: false,
      destination,
      params,
      query: {},
    });
    const origin = parsedDestination.hostname
      ? `${parsedDestination.protocol}//${parsedDestination.hostname}`
      : "";
    return { to: `${origin}${newUrl}`, permanent: rule.permanent };
  }
  return undefined;
}

// The groups the addresses held when they lost them, the fixture of the old addresses: the guides' groups as the menu
// had them then (Exosuit and Exocraft apart, joined since in the menu alone), and the tools' four groups.
const OLD_GUIDE_GROUP: Record<string, string> = {
  "exosuit-modules": "exosuit",
};
const GUIDE_PAGES = menu.flatMap((group) =>
  group.pages.map((page) => ({
    group:
      group.slug === "exosuit-and-exocraft"
        ? (OLD_GUIDE_GROUP[page.slug] ?? "exocraft")
        : group.slug,
    slug: page.slug,
  })),
);
const OLD_GUIDE_GROUPS = [...new Set(GUIDE_PAGES.map((page) => page.group))];
const PAGE_SLUGS = new Set(GUIDE_PAGES.map((page) => page.slug));
const OLD_TOOLS: Record<string, string[]> = {
  ships: [
    "interceptor-finder",
    "capital-freighter-finder",
    "freighter-finder",
    "living-ship-finder",
    "organic-frigate-finder",
    "starship-finder",
  ],
  finds: ["how-lucky-am-i"],
  recipes: ["crafting-recipes", "cooking-recipes"],
  planets: ["planet-globe"],
};
const TOOL_PAGES = Object.entries(OLD_TOOLS).flatMap(([group, slugs]) =>
  slugs.map((slug) => ({ group, slug })),
);

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("a guide under its group", () => {
  it.each(GUIDE_PAGES)(
    "/ru/guides/$group/$slug leads to its page in one hop",
    async ({ group, slug }) => {
      const list = await redirects();
      const first = hop(list, `${BASE_PATH}/ru/guides/${group}/${slug}`);
      expect(first).toEqual({
        to: `${BASE_PATH}/ru/guides/${slug}`,
        permanent: true,
      });
      const second = hop(list, first!.to);
      expect(second).toEqual(undefined);
    },
  );

  it("leads an old address without a language to the English page", async () => {
    const list = await redirects();
    const first = hop(list, `${BASE_PATH}/guides/ships/ship-types`);
    expect(first).toEqual({
      to: `${BASE_PATH}/en/guides/ship-types`,
      permanent: true,
    });
  });

  it("leads an old address without the prefix to the English page", async () => {
    const list = await redirects();
    const first = hop(list, "/guides/ships/ship-types");
    expect(first).toEqual({
      to: `${BASE_PATH}/en/guides/ship-types`,
      permanent: true,
    });
  });

  it("leads an old address on the old host to the English page on the domain", async () => {
    vi.stubEnv("LEGACY_HOST_REDIRECT", "1");
    const list = await redirects();
    const first = hop(list, "/guides/ships/ship-types", LEGACY_HOST);
    expect(first).toEqual({
      to: `https://seedarchive.gg${BASE_PATH}/en/guides/ship-types`,
      permanent: true,
    });
  });

  it("leads a guide that became a section to that section in one hop", async () => {
    const list = await redirects();
    const first = hop(list, `${BASE_PATH}/guides/freighters/frigate-traits`);
    expect(first).toEqual({
      to: `${BASE_PATH}/en/guides/frigates#frigate-traits`,
      permanent: true,
    });
  });
});

describe("a group's own page", () => {
  const plain = OLD_GUIDE_GROUPS.filter((slug) => !PAGE_SLUGS.has(slug));
  const shared = OLD_GUIDE_GROUPS.filter((slug) => PAGE_SLUGS.has(slug));

  it.each(plain)("/de/guides/%s leads to the guides' index", async (slug) => {
    const list = await redirects();
    const first = hop(list, `${BASE_PATH}/de/guides/${slug}`);
    expect(first).toEqual({ to: `${BASE_PATH}/de/guides`, permanent: true });
  });

  // Galaxies, systems, freighters: the guide of the same word wins the address.
  it.each(shared)("/en/guides/%s stays the guide's page", async (slug) => {
    const list = await redirects();
    const first = hop(list, `${BASE_PATH}/en/guides/${slug}`);
    expect(first).toEqual(undefined);
  });

  it.each(Object.keys(OLD_TOOLS))(
    "/es/tools/%s leads to the tools' index",
    async (slug) => {
      const list = await redirects();
      const first = hop(list, `${BASE_PATH}/es/tools/${slug}`);
      expect(first).toEqual({ to: `${BASE_PATH}/es/tools`, permanent: true });
    },
  );
});

describe("a tool under its group", () => {
  it.each(TOOL_PAGES)(
    "/es/tools/$group/$slug leads to its page in one hop",
    async ({ group, slug }) => {
      const list = await redirects();
      const first = hop(list, `${BASE_PATH}/es/tools/${group}/${slug}`);
      expect(first).toEqual({
        to: `${BASE_PATH}/es/tools/${slug}`,
        permanent: true,
      });
      const second = hop(list, first!.to);
      expect(second).toEqual(undefined);
    },
  );

  it("leads the refiners' old page under its group to the crafting page in one hop", async () => {
    const list = await redirects();
    const first = hop(list, `${BASE_PATH}/en/tools/recipes/refiner-recipes`);
    expect(first).toEqual({
      to: `${BASE_PATH}/en/tools/crafting-recipes`,
      permanent: true,
    });
  });

  it("leads an old tool address without a language to the English page", async () => {
    const list = await redirects();
    const first = hop(list, `${BASE_PATH}/tools/ships/freighter-finder`);
    expect(first).toEqual({
      to: `${BASE_PATH}/en/tools/freighter-finder`,
      permanent: true,
    });
  });
});
