import type {
  Book,
  Choose,
  Item,
  Recipe,
  Sheet,
} from "@seed-archive/ui/crafting";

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
type Part = [string, number];

// `[result, amount, ingredients, seconds, expedition]`, as the generator writes
// it; `expedition` is the number of the expedition whose missions alone give the
// blueprint, null for every other recipe.
type RecipeRow = [string, number, Part[], number, number | null];

// `full`: the dish's recipe opens whole, down to what you gather (a scan bonus of
// +6,000% or more, as the No Man's Sky generator marks it).
export type Food = {
  stat: string;
  bonus: string;
  seconds: number;
  full: boolean;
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

// A recipe takes one ingredient in the Portable Refiner, two in the Medium,
// three in the Large (the owner, 2026-11-08); the Nutrient Processor and the
// crafting menu take up to three as well.
export const SLOTS = 3;

// The one sheet of every item a recipe names, 16 tiles a row
// (`recipes_emit.py`): one for the three pages, cached once.
const SHEET = "items";
export const SHEETS: Record<string, Sheet> = {
  [SHEET]: { src: "/recipes/items.webp", columns: 16 },
};

// How deep a full tree goes before it stops: our own choice, deeper than any
// chain the game's tables need for a dish.
export const FULL_DEPTH = 6;

// The station of a recipe as the book names it: a refiner by the smallest that
// fits it, the Portable for one ingredient, the Medium for two, the Large for three.
const REFINERS = ["", "refiner-portable", "refiner-medium", "refiner-large"];

const SLUGS: Record<Station, ToolSlug> = {
  refiner: "refiner-recipes",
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

const WAYS: Way[] = STATIONS.flatMap((station) =>
  (recipes[station] as RecipeRow[]).map((row) => ({
    station,
    recipe: recipeOf(station, row),
  })),
);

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

// The address of an item's home: its station's page, with the item as the
// result asked for.
export function homePath(id: string) {
  const station = homeOf(id);
  return station
    ? `${toolPath(SLUGS[station])}?result=${encodeURIComponent(id)}`
    : undefined;
}

// The book of every recipe of the three pages, or of one station's; its items
// are every item, so a tree crosses the stations. `href` turns a path of this
// section into the full address in the page's language.
export function bookOf(
  labels: Labels,
  href: (path: string) => string,
  station?: Station,
): Book {
  const items: Record<string, Item> = {};
  for (const [id, stored] of Object.entries(STORED)) {
    const home = homePath(id);
    items[id] = {
      name: stored.name,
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
  return {
    recipes: WAYS.filter((way) => !station || way.station === station).map(
      (way) => way.recipe,
    ),
    items,
  };
}

// Every recipe a player can learn now, by what it makes: an expedition's crafts
// are left out of a tree's lower steps, since a player outside it cannot make them.
const LEARNABLE = new Map<string, Recipe[]>();
for (const { recipe } of WAYS) {
  if (!recipe.unlock) {
    const id = recipe.out[0].item;
    LEARNABLE.set(id, [...(LEARNABLE.get(id) ?? []), recipe]);
  }
}

const valueOf = (id: string) => STORED[id]?.value ?? 0;

// What one of the product of `recipe` costs at base value, each ingredient made
// the cheapest way below `path`.
function recipeCost(recipe: Recipe, path: string[]): number {
  const [{ n }] = recipe.out;
  return (
    recipe.in.reduce(
      (sum, { any: [part] }) =>
        sum + (part.n ?? 0) * cheapest(part.item, path).cost,
      0,
    ) / (n ?? 1)
  );
}

// What one of `id` costs at base value made the cheapest way, and that way: a
// substance is gathered, so it stays a leaf, and a product is made only when its
// ingredients cost less than the product itself.
function cheapest(id: string, path: string[]): { cost: number; way?: Recipe } {
  let best: { cost: number; way?: Recipe } = { cost: valueOf(id) };
  if (STORED[id]?.substance || path.length >= FULL_DEPTH || path.includes(id)) {
    return best;
  }
  for (const recipe of LEARNABLE.get(id) ?? []) {
    const cost = recipeCost(recipe, [...path, id]);
    if (cost < best.cost) {
      best = { cost, way: recipe };
    }
  }
  return best;
}

// Which recipe makes an item in a tree (the shared `Choose`): on top the
// cheapest of the recipes the page offers for it, below it the cheapest a player
// can learn, or none where gathering it costs less.
export const choose: Choose = (item, offered, path) => {
  if (!path.length) {
    let best: { cost: number; recipe?: Recipe } = { cost: Infinity };
    for (const recipe of offered) {
      const cost = recipeCost(recipe, [item]);
      if (cost < best.cost) {
        best = { cost, recipe };
      }
    }
    return best.recipe;
  }
  return cheapest(item, path).way;
};
