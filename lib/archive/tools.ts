// The tools in groups, as the header's Tools menu and /tools show them (the
// owner, 2026-11-24: grouped as the guides are), in the order a player looks
// for them: ships first, then rating a find, the recipes, and the planets.
// A group is a divider of the menu only: no page, no segment in a tool's
// address, /tools/<tool> (the owner, 2026-12-06). Its slug names its line,
// `menuLine.toolGroup.<slug>`, and the old addresses that held it. The paths are
// built in `paths.ts`.
export const TOOL_GROUPS = [
  {
    slug: "ships",
    id: "archive.toolsShips",
    tools: [
      { slug: "interceptor-finder", id: "archive.interceptorFinder" },
      {
        slug: "capital-freighter-finder",
        id: "archive.capitalFreighterFinder",
      },
      { slug: "freighter-finder", id: "archive.freighterFinder" },
      { slug: "living-ship-finder", id: "archive.livingShipFinder" },
      { slug: "organic-frigate-finder", id: "archive.livingFrigateFinder" },
      { slug: "starship-finder", id: "archive.starshipFinder" },
    ],
  },
  {
    slug: "finds",
    id: "archive.toolsFinds",
    tools: [{ slug: "how-lucky-am-i", id: "archive.luckCalculator" }],
  },
  {
    slug: "recipes",
    id: "archive.toolsRecipes",
    tools: [
      { slug: "crafting-recipes", id: "archive.craftingRecipes" },
      { slug: "cooking-recipes", id: "archive.cookingRecipes" },
    ],
  },
  {
    slug: "planets",
    id: "archive.toolsPlanets",
    tools: [{ slug: "planet-globe", id: "archive.planetGlobe" }],
  },
] as const;

export type ToolSlug = (typeof TOOL_GROUPS)[number]["tools"][number]["slug"];

// Every tool, in the groups' order: the footer, the sitemap and the redirects.
export const TOOLS = TOOL_GROUPS.flatMap((group) =>
  group.tools.map((tool) => tool),
);
