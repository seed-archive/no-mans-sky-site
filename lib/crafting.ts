import type { Book, Item, Recipe, Sheet } from "@seed-archive/ui/crafting";

// The whole file, in the browser: a recipe tree and an item's card cross every
// station and item (a card opens another card), and the recipe pages filter
// every recipe of their stations, so the browser computes with all of it. Only
// the components that draw recipes import this module; the guides load them
// lazily, where a page draws one (`DishList/lazy.tsx`, `LoopList/lazy.tsx`).
import recipes from "@/lib/archive/recipes.json";
import { toolPath } from "@/lib/archive/paths";
import type { ToolSlug } from "@/lib/archive/tools";

// The recipes of the refiners, the Nutrient Processor, and crafting by hand, from
// the game's tables (the No Man's Sky generator writes `recipes.json`;
// docs/crafting.md there), turned here, in the browser, into the shared recipe
// shape of `@seed-archive/ui/crafting` (the portal's `docs/crafting.md`). The
// network carries the compact arrays; the book is built from them.

export type Station = "refiner" | "cooking" | "crafting";

export const STATIONS: Station[] = ["refiner", "cooking", "crafting"];

// One ingredient or result: the item and how many.
export type Part = [string, number];

// `[result, amount, ingredients, seconds, expedition]`, as the generator writes
// it; `expedition` is the number of the expedition whose missions alone give the
// blueprint, null for every other recipe.
export type RecipeRow = [string, number, Part[], number, number | null];

// One station's recipes, as the generator writes them.
export function stationRows(station: Station): RecipeRow[] {
  return recipes[station] as RecipeRow[];
}

// A dish's bonus in the Nutrient Ingestor, and how long one unit lasts.
export type Food = {
  stat: string;
  bonus: string;
  seconds: number;
};

// `substance`: gathered, not made, so a whole recipe tree stops at it; `tile`:
// its place in the one sheet of the recipe pages.
export type Stored = {
  name: string;
  subtitle: string;
  description: string;
  value: number;
  tile: number | null;
  food: Food | null;
  substance: boolean;
};

export const STORED = recipes.items as Record<string, Stored>;

// An item's texts in the page's language, by item id, from the game's tables:
// its name, subtitle and description. A text missing keeps its English.
export type RecipeTexts = {
  names: Record<string, string>;
  subtitles: Record<string, string>;
  descriptions: Record<string, string>;
};

// A recipe takes one ingredient in the Portable Refiner, two in the Medium,
// three in the Large (the owner, 2026-11-08); the Nutrient Processor and the
// crafting menu take up to three as well.
export const SLOTS = 3;

// The one sheet of every item a recipe names, 16 tiles a row (the generator
// draws it): one for the three pages, cached once.
const SHEET = "items";
export const ITEM_SHEET: Sheet = { src: "/recipes/items.webp", columns: 16 };
export const SHEETS: Record<string, Sheet> = { [SHEET]: ITEM_SHEET };

// The station of a recipe as the book names it: a refiner by the smallest that
// fits it, the Portable for one ingredient, the Medium for two, the Large for three.
const REFINERS = ["", "refiner-portable", "refiner-medium", "refiner-large"];

// The page that lists a station's recipes: the refiners and by hand share one.
const SLUGS: Record<Station, ToolSlug> = {
  refiner: "crafting-recipes",
  cooking: "cooking-recipes",
  crafting: "crafting-recipes",
};

// The words the book needs in the page's language: each station's name and an
// expedition's blueprint.
export type Labels = {
  stations: Record<string, string>;
  expedition: (number: number) => string;
};

// A recipe with the station whose page lists it.
type Way = { station: Station; recipe: Recipe };

function recipeOf(station: Station, row: RecipeRow): Recipe {
  const [result, amount, parts, , expedition] = row;
  return {
    out: [{ item: result, n: amount }],
    in: parts.map(([item, n]) => ({ any: [{ item, n }] })),
    at: [station === "refiner" ? REFINERS[parts.length] : station],
    ...(expedition === null ? {} : { unlock: [`expedition-${expedition}`] }),
  };
}

// What one unit of a recipe's result costs in its ingredients, at base value.
function costOf(row: RecipeRow) {
  const [, amount, parts] = row;
  return (
    parts.reduce((sum, [item, n]) => sum + n * (STORED[item]?.value ?? 0), 0) /
    amount
  );
}

// Every recipe, the stations in turn; those a player can learn now before those
// only an expedition teaches, and of those the cheapest in its ingredients
// first: a tree takes an item's first recipe, so it takes the way a player
// would choose (Carbon Nanotubes from Carbon by hand, not from a dish).
const WAYS: Way[] = STATIONS.flatMap((station) =>
  stationRows(station).map((row) => ({
    station,
    row,
    recipe: recipeOf(station, row),
  })),
)
  .sort(
    (a, b) =>
      Number(Boolean(a.recipe.unlock)) - Number(Boolean(b.recipe.unlock)) ||
      costOf(a.row) - costOf(b.row),
  )
  .map(({ station, recipe }) => ({ station, recipe }));

// The home of an item, the one page that states its recipes (the site's
// docs/seo.md, An item's home): the station that makes it the most ways, the
// first of refiner, Nutrient Processor, by hand on a tie; none for an item no
// recipe makes.
function homeOf(id: string): Station | undefined {
  const counts = STATIONS.map(
    (station) =>
      WAYS.filter(
        (way) => way.station === station && way.recipe.out[0].item === id,
      ).length,
  );
  const most = Math.max(...counts);
  return most ? STATIONS[counts.indexOf(most)] : undefined;
}

// The address of an item's home: its station's page, the search on the item.
function homePath(id: string) {
  const station = homeOf(id);
  return station
    ? `${toolPath(SLUGS[station])}?want=${encodeURIComponent(id)}`
    : undefined;
}

// The book of every recipe of the three pages: a tree and a card cross the
// stations. `href` turns a path of this section into the full address in the
// page's language; `names` are the items' names in that language, by id, from
// the game's tables (an item without one keeps its English name).
export function bookOf(
  labels: Labels,
  href: (path: string) => string,
  names: Record<string, string>,
): Book {
  const items: Record<string, Item> = {};
  for (const [id, stored] of Object.entries(STORED)) {
    const home = homePath(id);
    items[id] = {
      name: names[id] ?? stored.name,
      ...(stored.tile === null
        ? {}
        : { icon: { sheet: SHEET, tile: stored.tile } }),
      ...(home ? { href: href(home) } : {}),
      ...(stored.substance ? { raw: true } : {}),
    };
  }
  for (const [id, name] of Object.entries(labels.stations)) {
    items[id] = { name };
  }
  for (const way of WAYS) {
    for (const unlock of way.recipe.unlock ?? []) {
      items[unlock] ??= {
        name: labels.expedition(Number(unlock.split("-")[1])),
      };
    }
  }
  return { recipes: WAYS.map((way) => way.recipe), items };
}
