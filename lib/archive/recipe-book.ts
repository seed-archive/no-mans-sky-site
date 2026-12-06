import type { Book, Recipe } from "@seed-archive/ui/crafting";

// The recipe pages' benches, their addresses, and the filter a visitor sets,
// over a station's slice of the book (the portal's docs/crafting.md, The data):
// the server cuts by bench, the browser filters the slice. No recipe data here,
// so a client module may import it.

// The one sheet of every item a recipe names, 16 tiles a row (the generator
// draws it), shared by both pages and the guides.
export const ITEM_SHEET_NAME = "items";
export const ITEM_SHEET = { src: "/recipes/items.webp", columns: 16 };

// A recipe takes one ingredient in the Portable Refiner, two in the Medium,
// three in the Large (the owner, 2026-11-08); the Nutrient Processor and the
// crafting menu take up to three as well.
export const SLOTS = 3;

// Where a recipe is made, the first dropdown of a recipe page: a refiner by its
// size, the Nutrient Processor, or the crafting menu.
export enum Bench {
  PORTABLE = "PORTABLE",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
  COOKING = "COOKING",
  HAND = "HAND",
}

// A bench's station in the book, `Recipe.at`: a refiner recipe stands at every
// refiner it fits, the smallest first, so a bench's slice holds what it makes.
export const BENCH_STATIONS: Record<Bench, string> = {
  [Bench.PORTABLE]: "refiner-portable",
  [Bench.MEDIUM]: "refiner-medium",
  [Bench.LARGE]: "refiner-large",
  [Bench.COOKING]: "cooking",
  [Bench.HAND]: "crafting",
};

// A bench in the address (`?station=`) and in its endpoint's path: its English
// name, lower case, with dashes (the portal's docs/crafting.md, The recipe tool).
export const BENCH_SLUGS: Record<Bench, string> = {
  [Bench.PORTABLE]: "portable-refiner",
  [Bench.MEDIUM]: "medium-refiner",
  [Bench.LARGE]: "large-refiner",
  [Bench.COOKING]: "nutrient-processor",
  [Bench.HAND]: "by-hand",
};

// A bench's name in the dropdown, a message id.
export const BENCH_LABELS: Record<Bench, string> = {
  [Bench.PORTABLE]: "recipes.stationPortable",
  [Bench.MEDIUM]: "recipes.stationMedium",
  [Bench.LARGE]: "recipes.stationLarge",
  [Bench.COOKING]: "recipes.stationCooking",
  [Bench.HAND]: "recipes.stationCrafting",
};

// The ingredients a bench takes.
export const BENCH_SLOTS: Record<Bench, number> = {
  [Bench.PORTABLE]: 1,
  [Bench.MEDIUM]: 2,
  [Bench.LARGE]: 3,
  [Bench.COOKING]: SLOTS,
  [Bench.HAND]: SLOTS,
};

// The two recipe pages and their benches, in the dropdown's order; the first is
// the bench a page opens on and draws on the server.
export const RECIPE_PAGES = {
  "crafting-recipes": [Bench.PORTABLE, Bench.MEDIUM, Bench.LARGE, Bench.HAND],
  "cooking-recipes": [Bench.COOKING],
} as const satisfies Record<string, readonly Bench[]>;

export type RecipePage = keyof typeof RECIPE_PAGES;

// The address of a bench's slice, a static file (the portal's docs/crafting.md,
// The data), without the section's prefix.
export function stationPath(page: RecipePage, bench: Bench, language: string) {
  return `/api/recipes/${page}/${BENCH_SLUGS[bench]}/${language}`;
}

// The address of an item card's slice.
export function cardPath(id: string, language: string) {
  return `/api/recipes/item/${encodeURIComponent(id)}/${language}`;
}

// The filter of a recipe page: the bench, the ingredients picked, the result
// wanted, and whether the crafts only an expedition teaches are shown.
export type Filter = {
  bench: Bench;
  slots: (string | null)[];
  result: string | null;
  expeditions: boolean;
};

// The filter with nothing picked at a bench.
export function emptyAt(bench: Bench): Filter {
  return { bench, slots: [null, null, null], result: null, expeditions: false };
}

// The expedition whose missions alone give a recipe's blueprint, from its
// unlock id (`expedition-<n>`), or none.
export function expeditionOf(recipe: Recipe): number | null {
  const unlock = recipe.unlock?.find((id) => id.startsWith("expedition-"));
  return unlock ? Number(unlock.slice("expedition-".length)) : null;
}

// Whether a recipe of the bench's slice is shown by the expedition switch,
// holds every ingredient picked, each as often as picked, and gives the result
// picked.
export function matches(recipe: Recipe, filter: Filter) {
  if (!filter.expeditions && expeditionOf(recipe) !== null) {
    return false;
  }
  if (filter.result && recipe.out[0].item !== filter.result) {
    return false;
  }
  const left = recipe.in.map((part) => part.any[0].item);
  for (const id of filter.slots) {
    if (!id) {
      continue;
    }
    const at = left.indexOf(id);
    if (at < 0) {
      return false;
    }
    left.splice(at, 1);
  }
  return true;
}

// The bench the address names (`?station=<slug>`) on a page, or none.
export function benchNamed(benches: readonly Bench[], station: string | null) {
  return benches.find((bench) => BENCH_SLUGS[bench] === station) ?? null;
}

// The bench of a page an item's recipes are shown at when the address names
// none: of its makers (a card's slice), the station that makes it the most
// ways, the largest refiner for a refiner; none when the page makes it nowhere.
export function homeBench(
  benches: readonly Bench[],
  makers: Recipe[],
): Bench | null {
  const counts = benches.map(
    (bench) =>
      makers.filter((recipe) => recipe.at.includes(BENCH_STATIONS[bench]))
        .length,
  );
  const most = Math.max(0, ...counts);
  return most ? benches[counts.lastIndexOf(most)] : null;
}

// The filter for an item wanted at a bench, over the bench's slice: the item
// picked, the expedition switch on where only an expedition teaches it there;
// nothing picked when the bench does not make it.
export function wantAt(slice: Book, bench: Bench, want: string): Filter {
  const here = slice.recipes.filter((recipe) => recipe.out[0].item === want);
  return here.length
    ? {
        ...emptyAt(bench),
        result: want,
        expeditions: here.every((recipe) => expeditionOf(recipe) !== null),
      }
    : emptyAt(bench);
}

// The address of a filter: the bench always, the item when one is picked.
export function addressOf(filter: Filter) {
  const query = new URLSearchParams({ station: BENCH_SLUGS[filter.bench] });
  if (filter.result) {
    query.set("want", filter.result.toLowerCase());
  }
  return `?${query}`;
}
