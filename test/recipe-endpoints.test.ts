import { describe, expect, it, vi } from "vitest";
import {
  CARD_ROWS,
  madeBy,
  tree,
  type Book,
  type CardSlice,
} from "@seed-archive/ui/crafting/book";

// The book is built on the server; Next.js resolves `server-only` itself, so a test in Node stands it in.
vi.mock("server-only", () => ({}));
import * as stationRoute from "../app/api/recipes/[page]/[station]/[lang]/route";
import * as itemRoute from "../app/api/recipes/item/[id]/[lang]/route";
import {
  Bench,
  RECIPE_PAGES,
  addressOf,
  benchNamed,
  emptyAt,
  homeBench,
  matches,
  wantAt,
} from "../lib/archive/recipe-book";
import {
  benchSlice,
  recipeBook,
  STORED,
  stationRows,
  type RecipeRow,
} from "../lib/crafting";
import { LANGUAGES } from "../lib/i18n/languages";
import { recipeTexts } from "../lib/i18n/statistics";

// The recipe tool's data (the portal's docs/crafting.md, The data): one book on the server, a static slice a bench and
// language, a static card an item and language; the browser filters a slice.

const REFINED = stationRows("refiner");
const CRAFTED = stationRows("crafting");

// A recipe as the data has it and as a slice has it, comparable: its result and its ingredients.
const rowKey = ([result, , parts]: RecipeRow) =>
  `${result}<${parts.map(([id, n]) => `${n}${id}`).join("+")}`;
const recipeKey = (recipe: Book["recipes"][number]) =>
  `${recipe.out[0].item}<${recipe.in.map((part) => `${part.any[0].n}${part.any[0].item}`).join("+")}`;

// A refiner recipe of two ingredients any player can learn, whose result no craft by hand makes.
const TWO = REFINED.find(
  (row) =>
    row[2].length === 2 &&
    row[4] === null &&
    CRAFTED.every((other) => other[0] !== row[0]),
)!;
// A craft only an expedition teaches, whose result no other recipe makes.
const EXPEDITION = CRAFTED.find(
  (row) =>
    row[4] !== null &&
    [...REFINED, ...CRAFTED, ...stationRows("cooking")].every(
      (other) => other[0] !== row[0] || other[4] !== null,
    ),
)!;
// A craft by hand any player can learn, whose result no refiner makes.
const CRAFT = CRAFTED.find(
  (row) => row[4] === null && REFINED.every((other) => other[0] !== row[0]),
)!;

async function stationSlice(page: string, station: string, lang: string) {
  const response = await stationRoute.GET(new Request("http://site"), {
    params: Promise.resolve({ page, station, lang }),
  });
  const body: Book = await response.json();
  return body;
}

async function cardOf(id: string, lang: string) {
  const response = await itemRoute.GET(new Request("http://site"), {
    params: Promise.resolve({ id, lang }),
  });
  const body: CardSlice = await response.json();
  return body;
}

describe("a bench's endpoint", () => {
  it("answers the medium refiner with exactly the refiner recipes of one or two ingredients", async () => {
    const slice = await stationSlice(
      "crafting-recipes",
      "medium-refiner",
      "ru",
    );
    const expected = REFINED.filter((row) => row[2].length <= 2)
      .map(rowKey)
      .sort();
    expect(slice.recipes.map(recipeKey).sort()).toEqual(expected);
  });

  it("names its items in the page's language", async () => {
    const slice = await stationSlice(
      "crafting-recipes",
      "medium-refiner",
      "ru",
    );
    const name = recipeTexts("ru").names[TWO[0]] ?? STORED[TWO[0]].name;
    expect(slice.items[TWO[0]].name).toEqual(name);
  });

  it("holds only the items its recipes name", async () => {
    const slice = await stationSlice("crafting-recipes", "by-hand", "en");
    const named = new Set(
      slice.recipes.flatMap((recipe) => [
        ...recipe.out.map((one) => one.item),
        ...recipe.in.map((part) => part.any[0].item),
        ...recipe.at,
        ...(recipe.unlock ?? []),
      ]),
    );
    expect(Object.keys(slice.items).filter((id) => !named.has(id))).toEqual([]);
  });

  it("answers 404 for a bench another page holds", async () => {
    const response = await stationRoute.GET(new Request("http://site"), {
      params: Promise.resolve({
        page: "cooking-recipes",
        station: "by-hand",
        lang: "en",
      }),
    });
    expect(response.status).toEqual(404);
  });

  // With `dynamicParams = false` an unknown address never reached the handler:
  // Next.js answered it with a 308 to a page path (#186).
  it("lets an unknown address reach the handler's own 404", () => {
    const routes = [stationRoute.dynamicParams, itemRoute.dynamicParams];
    expect(routes).toEqual([true, true]);
  });

  it("answers 404 for an item no card exists for", async () => {
    const response = await itemRoute.GET(new Request("http://site"), {
      params: Promise.resolve({ id: "NOT_AN_ITEM", lang: "en" }),
    });
    expect(response.status).toEqual(404);
  });

  it("is a static file for every page, bench and language", () => {
    const params = stationRoute.generateStaticParams();
    const expected = Object.entries(RECIPE_PAGES).flatMap(([page, benches]) =>
      benches.flatMap((bench) =>
        LANGUAGES.map((lang) => ({
          page,
          station: addressOf(emptyAt(bench)).slice("?station=".length),
          lang,
        })),
      ),
    );
    expect(params).toEqual(expected);
  });
});

describe("the first view", () => {
  it("holds the page's first bench alone: one-ingredient refiner recipes", () => {
    const first = benchSlice("en", RECIPE_PAGES["crafting-recipes"][0]);
    const expected = REFINED.filter((row) => row[2].length === 1)
      .map(rowKey)
      .sort();
    expect(first.recipes.map(recipeKey).sort()).toEqual(expected);
  });
});

describe("an item card's endpoint", () => {
  // An item more recipes use than a card lists.
  const USED = Object.keys(STORED).find(
    (id) =>
      [...REFINED, ...CRAFTED, ...stationRows("cooking")].filter((row) =>
        row[2].some(([part]) => part === id),
      ).length > CARD_ROWS,
  )!;
  const usersOf = (id: string) =>
    [...REFINED, ...CRAFTED, ...stationRows("cooking")].filter((row) =>
      row[2].some(([part]) => part === id),
    ).length;

  it("counts the users past the first ones it lists", async () => {
    const card = await cardOf(USED, "en");
    expect(card.more.users).toEqual(usersOf(USED) - CARD_ROWS);
  });

  it("holds the item's whole tree", async () => {
    const card = await cardOf(TWO[0], "en");
    const fromCard = tree(card, TWO[0]);
    const fromBook = tree(recipeBook("en"), TWO[0]);
    expect(fromCard).toEqual(fromBook);
  });

  it("is a static file for every item and language", () => {
    const params = itemRoute.generateStaticParams();
    expect(params).toHaveLength(Object.keys(STORED).length * LANGUAGES.length);
  });
});

describe("the book", () => {
  // An item made both at the Nutrient Processor and by hand, the dish dearer than crafting by hand (Carbon Nanotubes).
  const cost = (row: RecipeRow) =>
    row[2].reduce((sum, [id, n]) => sum + n * STORED[id].value, 0);
  const DEAR = stationRows("cooking").find((row) =>
    CRAFTED.some(
      (other) =>
        other[0] === row[0] && other[4] === null && cost(other) < cost(row),
    ),
  )!;
  const BY_HAND = CRAFTED.find((row) => row[0] === DEAR[0] && row[4] === null)!;

  it("draws an item's tree from its cheapest recipe, not the first station's", () => {
    const drawn = tree(recipeBook("en"), DEAR[0]);
    expect(drawn.parts.map((part) => part.item)).toEqual(
      BY_HAND[2].map(([id]) => id),
    );
  });
});

describe("the filter over a slice", () => {
  const large = benchSlice("en", Bench.LARGE);
  const recipe = large.recipes.find((one) => recipeKey(one) === rowKey(TWO))!;

  it("keeps a recipe that holds the ingredient picked, and only it", () => {
    const held = { ...emptyAt(Bench.LARGE), slots: [TWO[2][0][0], null, null] };
    const other = { ...emptyAt(Bench.LARGE), slots: [CRAFT[0], null, null] };
    expect(matches(recipe, held)).toBe(true);
    expect(matches(recipe, other)).toBe(false);
  });

  it("hides an expedition's craft until its switch is on", () => {
    const hand = benchSlice("en", Bench.HAND);
    const craft = hand.recipes.find(
      (one) => recipeKey(one) === rowKey(EXPEDITION),
    )!;
    expect(matches(craft, emptyAt(Bench.HAND))).toBe(false);
    expect(matches(craft, { ...emptyAt(Bench.HAND), expeditions: true })).toBe(
      true,
    );
  });
});

describe("the address of the recipe page", () => {
  const benches = RECIPE_PAGES["crafting-recipes"];

  it("opens the bench ?station= names, and none for an unknown one", () => {
    expect(benchNamed(benches, "medium-refiner")).toBe(Bench.MEDIUM);
    expect(benchNamed(benches, "forge")).toBeNull();
  });

  it("opens an item's own bench when only ?want= is given", async () => {
    const refined = await cardOf(TWO[0], "en");
    const crafted = await cardOf(CRAFT[0], "en");
    expect(homeBench(benches, madeBy(refined, TWO[0]))).toBe(Bench.LARGE);
    expect(homeBench(benches, madeBy(crafted, CRAFT[0]))).toBe(Bench.HAND);
  });

  it("picks ?want= at a bench that makes it, and nothing at one that does not", () => {
    const picked = wantAt(benchSlice("en", Bench.MEDIUM), Bench.MEDIUM, TWO[0]);
    const elsewhere = wantAt(benchSlice("en", Bench.HAND), Bench.HAND, TWO[0]);
    expect(picked.result).toBe(TWO[0]);
    expect(elsewhere).toEqual(emptyAt(Bench.HAND));
  });

  it("turns the expedition switch on for an item only an expedition teaches", () => {
    const filter = wantAt(
      benchSlice("en", Bench.HAND),
      Bench.HAND,
      EXPEDITION[0],
    );
    expect(filter.expeditions).toBe(true);
  });

  it("writes the bench and the item, in lower case", () => {
    const query = new URLSearchParams(
      addressOf({ ...emptyAt(Bench.MEDIUM), result: TWO[0] }),
    );
    expect(query.get("station")).toBe("medium-refiner");
    expect(query.get("want")).toBe(TWO[0].toLowerCase());
  });
});
