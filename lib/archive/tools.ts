// The tools, one list as the header's Tools menu and /tools show them, in the
// order a player looks for them: ships first, then rating a find, the recipes,
// and the planet. Not split into groups: their kinds are too uneven to group
// whole (the portal's docs/seo.md, Groups by meaning, all or none). A tool
// stands at /tools/<tool>; the paths are built in `paths.ts`. Also the footer,
// the sitemap and the redirects.
export const TOOLS = [
  { slug: "interceptor-finder", id: "archive.interceptorFinder" },
  { slug: "capital-freighter-finder", id: "archive.capitalFreighterFinder" },
  { slug: "freighter-finder", id: "archive.freighterFinder" },
  { slug: "living-ship-finder", id: "archive.livingShipFinder" },
  { slug: "organic-frigate-finder", id: "archive.livingFrigateFinder" },
  { slug: "starship-finder", id: "archive.starshipFinder" },
  { slug: "how-lucky-am-i", id: "archive.luckCalculator" },
  { slug: "crafting-recipes", id: "archive.craftingRecipes" },
  { slug: "cooking-recipes", id: "archive.cookingRecipes" },
  { slug: "planet-globe", id: "archive.planetGlobe" },
] as const;

export type ToolSlug = (typeof TOOLS)[number]["slug"];
