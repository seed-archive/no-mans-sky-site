import "server-only";

// The server-safe entry of the shared crafting logic, with no React in it.
import {
  cardSlice,
  sliceOf,
  stationSlice,
  type Book,
  type Item,
  type Recipe,
} from "@seed-archive/ui/crafting/book";

import recipes from "@/lib/archive/recipes.json";
import { toolPath } from "@/lib/archive/paths";
import {
  BENCH_SLUGS,
  BENCH_STATIONS,
  ITEM_SHEET,
  ITEM_SHEET_NAME,
  RECIPE_PAGES,
  Bench,
  type RecipePage,
} from "@/lib/archive/recipe-book";
import { localPath, type Language } from "@/lib/i18n/languages";
import { messageOf } from "@/lib/i18n/messages";
import { recipeTexts } from "@/lib/i18n/statistics";
import { BASE_PATH } from "@/lib/site";

// The recipes of the refiners, the Nutrient Processor, and crafting by hand,
// from the game's tables (the No Man's Sky generator writes `recipes.json`),
// built here, on the server only, into the shared `Book` of
// `@seed-archive/ui/crafting` in a page's language (the portal's
// docs/crafting.md, The data). A page and the endpoints send slices of it; no
// client module imports the recipe data.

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
export type Food = { stat: string; bonus: string; seconds: number };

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

// An item's texts in a language, by item id, from the game's tables: its name,
// subtitle and description. A text missing keeps its English.
export type RecipeTexts = {
  names: Record<string, string>;
  subtitles: Record<string, string>;
  descriptions: Record<string, string>;
};

// The refiners by the count of ingredients they take, smallest first: a refiner
// recipe stands at every one it fits.
const REFINERS = [Bench.PORTABLE, Bench.MEDIUM, Bench.LARGE];

// The page that lists a station's recipes: the refiners and by hand share one.
const PAGE_OF: Record<Station, RecipePage> = {
  refiner: "crafting-recipes",
  cooking: "cooking-recipes",
  crafting: "crafting-recipes",
};

// The names of the stations, a message id each.
const STATION_NAMES: Record<string, string> = {
  "refiner-portable": "recipes.stationPortable",
  "refiner-medium": "recipes.stationMedium",
  "refiner-large": "recipes.stationLarge",
  cooking: "recipes.stationCooking",
  crafting: "recipes.stationCrafting",
};

// A recipe with the station whose rows hold it.
type Way = { station: Station; row: RecipeRow };

function recipeOf(station: Station, row: RecipeRow): Recipe {
  const [result, amount, parts, seconds, expedition] = row;
  return {
    out: [{ item: result, n: amount }],
    in: parts.map(([item, n]) => ({ any: [{ item, n }] })),
    at:
      station === "refiner"
        ? REFINERS.slice(parts.length - 1).map((bench) => BENCH_STATIONS[bench])
        : [station],
    ...(seconds > 0 ? { seconds } : {}),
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
// would choose (Carbon Nanotubes from Carbon by hand, not from a dish). A
// bench's slice keeps this order.
const WAYS: Way[] = STATIONS.flatMap((station) =>
  stationRows(station).map((row) => ({ station, row })),
).sort(
  (a, b) =>
    Number(a.row[4] !== null) - Number(b.row[4] !== null) ||
    costOf(a.row) - costOf(b.row),
);

// The home of an item, the one page that states its recipes (the site's
// docs/seo.md, An item's home): the station that makes it the most ways, the
// first of refiner, Nutrient Processor, by hand on a tie; none for an item no
// recipe makes. A refiner opens at the Large, which makes every refiner recipe.
function homePath(id: string) {
  const counts = STATIONS.map(
    (station) =>
      WAYS.filter((way) => way.station === station && way.row[0] === id).length,
  );
  const most = Math.max(...counts);
  if (!most) {
    return undefined;
  }
  const station = STATIONS[counts.indexOf(most)];
  const query = new URLSearchParams({
    ...(station === "refiner" ? { station: BENCH_SLUGS[Bench.LARGE] } : {}),
    want: id.toLowerCase(),
  });
  return `${toolPath(PAGE_OF[station])}?${query}`;
}

// An item's own facts, drawn by the site's card (`facts`): its kind, its
// description, what it sells for, and a dish's bonus, in the page's language.
function factsOf(id: string, texts: RecipeTexts, language: Language) {
  const stored = STORED[id];
  const description = texts.descriptions[id] ?? stored.description;
  return {
    subtitle: texts.subtitles[id] ?? stored.subtitle,
    ...(description ? { description } : {}),
    sells: messageOf(language, "recipes.value", {
      value: stored.value.toLocaleString("en"),
    }),
    ...(stored.food
      ? {
          bonus: `${stored.food.stat} ${stored.food.bonus}`,
          food: messageOf(language, "recipes.food", {
            stat: stored.food.stat,
            bonus: stored.food.bonus,
            minutes: String(Math.round(stored.food.seconds / 60)),
          }),
        }
      : {}),
  };
}

const BOOKS = new Map<Language, Book>();

// The book of every recipe of the three pages in a language: a tree and a card
// cross the stations. Built once a language and kept.
export function recipeBook(language: Language): Book {
  const known = BOOKS.get(language);
  if (known) {
    return known;
  }
  const texts = recipeTexts(language);
  const items: Record<string, Item> = {};
  for (const [id, stored] of Object.entries(STORED)) {
    const home = homePath(id);
    items[id] = {
      name: texts.names[id] ?? stored.name,
      ...(stored.tile === null
        ? {}
        : { icon: { sheet: ITEM_SHEET_NAME, tile: stored.tile } }),
      ...(home ? { href: `${BASE_PATH}${localPath(language, home)}` } : {}),
      ...(stored.substance ? { raw: true } : {}),
      facts: factsOf(id, texts, language),
    };
  }
  for (const [id, message] of Object.entries(STATION_NAMES)) {
    items[id] = { name: messageOf(language, message) };
  }
  const book: Book = {
    recipes: WAYS.map((way) => recipeOf(way.station, way.row)),
    items,
    sheets: { [ITEM_SHEET_NAME]: ITEM_SHEET },
  };
  for (const recipe of book.recipes) {
    for (const unlock of recipe.unlock ?? []) {
      items[unlock] ??= {
        name: messageOf(language, "recipes.expedition", {
          number: unlock.split("-")[1],
        }),
      };
    }
  }
  BOOKS.set(language, book);
  return book;
}

// A slice's items without their facts: a table, a tree and a drawing show an
// item's name and picture alone, and its card reads the facts from its own
// slice; the descriptions would weigh most of a bench's slice.
function bare(slice: Book): Book {
  return {
    ...slice,
    items: Object.fromEntries(
      Object.entries(slice.items).map(([id, item]) => {
        const shown: Item = { ...item };
        delete shown.facts;
        return [id, shown];
      }),
    ),
  };
}

// A bench's slice: its recipes in the book's order, the items and the sheet
// they name.
export function benchSlice(language: Language, bench: Bench): Book {
  return bare(stationSlice(recipeBook(language), BENCH_STATIONS[bench]));
}

// An item card's slice: its whole tree, its first makers and users, and how
// many more of each.
export function itemSlice(language: Language, id: string) {
  return cardSlice(recipeBook(language), id);
}

// Every item a card can open: each the book names.
export function itemIds() {
  return Object.keys(STORED);
}

// The slice a guide's trees read: the cards of its items joined, each item's
// whole tree in it. A click opens the item's card from its endpoint.
export function treeSlice(language: Language, ids: string[]): Book {
  const book = recipeBook(language);
  const known = ids.filter((id) => id in STORED);
  const held = new Set(known.flatMap((id) => cardSlice(book, id).recipes));
  // In the book's order: a tree takes an item's first recipe.
  const recipes = book.recipes.filter((recipe) => held.has(recipe));
  return bare(sliceOf(book, recipes, known));
}

// The slice a drawing of given items reads, their names and pictures alone (a
// refiner loop the generator drew): no recipe.
export function itemsSlice(language: Language, ids: string[]): Book {
  return bare(sliceOf(recipeBook(language), [], ids));
}

// The benches of every page with their slices' paths, for the endpoint's
// static files.
export function stationParams() {
  return Object.entries(RECIPE_PAGES).flatMap(([page, benches]) =>
    benches.map((bench) => ({ page, station: BENCH_SLUGS[bench] })),
  );
}
