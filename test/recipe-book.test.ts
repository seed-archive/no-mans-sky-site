import { describe, expect, it } from "vitest";

import {
  Bench,
  addressOf,
  benchesOf,
  cardFor,
  emptyAt,
  filterFor,
  itemOf,
  matches,
  waysOf,
} from "../lib/archive/recipe-book";
import { STORED, type Station } from "../lib/crafting";

// The page of crafting and refiner recipes, in its dropdown's order.
const STATIONS: Station[] = ["refiner", "crafting"];
const WAYS = waysOf(STATIONS);
const BENCHES = benchesOf(STATIONS);
const REFINED = WAYS.filter((way) => way.station === "refiner");
const CRAFTED = WAYS.filter((way) => way.station === "crafting");

// A refiner recipe of two ingredients that any player can learn, whose result
// no craft by hand makes.
const TWO = REFINED.find(
  (way) =>
    way.row[2].length === 2 &&
    way.row[4] === null &&
    CRAFTED.every((other) => other.row[0] !== way.row[0]),
)!;
// An item another refiner recipe needs and TWO does not.
const OTHER = REFINED.flatMap((way) => way.row[2].map((part) => part[0])).find(
  (id) => !TWO.row[2].some((part) => part[0] === id),
)!;
// A craft only an expedition teaches, whose result no other recipe makes.
const EXPEDITION = CRAFTED.find(
  (way) =>
    way.row[4] !== null &&
    WAYS.every((other) => other.row[0] !== way.row[0] || other.row[4] !== null),
)!;
// A craft by hand any player can learn, whose result no refiner makes.
const CRAFT = CRAFTED.find(
  (way) =>
    way.row[4] === null &&
    REFINED.every((other) => other.row[0] !== way.row[0]),
)!;

describe("the station dropdown", () => {
  it("lists the three refiners, then by hand", () => {
    expect(BENCHES).toEqual([
      Bench.PORTABLE,
      Bench.MEDIUM,
      Bench.LARGE,
      Bench.HAND,
    ]);
  });

  it("leaves out a recipe that needs a larger refiner", () => {
    expect(matches(TWO, emptyAt(Bench.PORTABLE))).toBe(false);
    expect(matches(TWO, emptyAt(Bench.MEDIUM))).toBe(true);
    expect(matches(TWO, emptyAt(Bench.LARGE))).toBe(true);
  });

  it("keeps a refiner's recipes and crafts by hand apart", () => {
    expect(matches(TWO, emptyAt(Bench.HAND))).toBe(false);
    expect(matches(CRAFT, emptyAt(Bench.HAND))).toBe(true);
    expect(matches(CRAFT, emptyAt(Bench.LARGE))).toBe(false);
  });
});

describe("the recipe table's filter", () => {
  it("keeps a recipe that holds the ingredient picked, and only it", () => {
    const held = {
      ...emptyAt(Bench.LARGE),
      slots: [TWO.row[2][0][0], null, null],
    };
    const other = { ...emptyAt(Bench.LARGE), slots: [OTHER, null, null] };
    expect(matches(TWO, held)).toBe(true);
    expect(matches(TWO, other)).toBe(false);
  });

  it("hides an expedition's craft until its switch is on", () => {
    expect(matches(EXPEDITION, emptyAt(Bench.HAND))).toBe(false);
    expect(
      matches(EXPEDITION, { ...emptyAt(Bench.HAND), expeditions: true }),
    ).toBe(true);
  });
});

describe("the address of the recipe page", () => {
  it("opens the station ?station= names, with the item ?want= names", () => {
    const filter = filterFor(
      WAYS,
      BENCHES,
      "medium-refiner",
      TWO.row[0].toLowerCase(),
    );
    expect(filter.bench).toBe(Bench.MEDIUM);
    expect(filter.result).toBe(TWO.row[0]);
  });

  it("opens the first station when ?station= is unknown or missing", () => {
    const unknown = filterFor(WAYS, BENCHES, "forge", null);
    const missing = filterFor(WAYS, BENCHES, null, null);
    expect(unknown).toEqual(emptyAt(Bench.PORTABLE));
    expect(missing).toEqual(emptyAt(Bench.PORTABLE));
  });

  it("opens an item's own station when only ?want= is given", () => {
    const refined = filterFor(WAYS, BENCHES, null, TWO.row[0]);
    const crafted = filterFor(WAYS, BENCHES, null, CRAFT.row[0]);
    expect(refined.bench).toBe(Bench.LARGE);
    expect(crafted.bench).toBe(Bench.HAND);
    expect(crafted.result).toBe(CRAFT.row[0]);
  });

  it("ignores ?want= an item the station does not make", () => {
    const filter = filterFor(WAYS, BENCHES, "by-hand", TWO.row[0]);
    expect(filter).toEqual(emptyAt(Bench.HAND));
  });

  it("turns the expedition switch on for an item only an expedition teaches", () => {
    const filter = filterFor(WAYS, BENCHES, "by-hand", EXPEDITION.row[0]);
    expect(filter.expeditions).toBe(true);
  });

  it("writes the station and the item, in lower case, and reads them back", () => {
    const picked = { ...emptyAt(Bench.MEDIUM), result: TWO.row[0] };
    const address = addressOf(picked);
    const query = new URLSearchParams(address);
    expect(query.get("station")).toBe("medium-refiner");
    expect(query.get("want")).toBe(TWO.row[0].toLowerCase());
    const back = filterFor(
      WAYS,
      BENCHES,
      query.get("station"),
      query.get("want"),
    );
    expect(back.bench).toBe(Bench.MEDIUM);
    expect(back.result).toBe(TWO.row[0]);
  });

  it("opens the card ?result= names, an ingredient's too", () => {
    const card = cardFor(WAYS, TWO.row[2][0][0]);
    expect(card).toBe(TWO.row[2][0][0]);
    expect(cardFor(WAYS, "NOT_AN_ITEM")).toBeNull();
  });
});

describe("an item in the page's language", () => {
  it("takes the language's texts and keeps English where one is missing", () => {
    const id = TWO.row[0];
    const texts = { names: { [id]: "Имя" }, subtitles: {}, descriptions: {} };
    const item = itemOf(id, texts);
    expect(item.name).toBe("Имя");
    expect(item.subtitle).toBe(STORED[id].subtitle);
  });
});
