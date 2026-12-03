import { describe, expect, it } from "vitest";

import {
  EMPTY,
  cardFor,
  filterFor,
  itemOf,
  matches,
} from "../lib/archive/recipe-book";
import { STORED, stationRows } from "../lib/crafting";

const REFINER = stationRows("refiner");
const CRAFTING = stationRows("crafting");

// A refiner recipe of two ingredients that any player can learn.
const TWO = REFINER.find((row) => row[2].length === 2 && row[4] === null)!;
// An item another refiner recipe needs and TWO does not.
const OTHER = REFINER.flatMap((row) => row[2].map((part) => part[0])).find(
  (id) => !TWO[2].some((part) => part[0] === id),
)!;
// A craft only an expedition teaches, whose result no other craft makes.
const EXPEDITION = CRAFTING.find(
  (row) =>
    row[4] !== null &&
    CRAFTING.every((other) => other[0] !== row[0] || other[4] !== null),
)!;

describe("the recipe table's filter", () => {
  it("leaves out a recipe that needs a larger refiner", () => {
    expect(matches(TWO, { ...EMPTY, size: 1 })).toBe(false);
    expect(matches(TWO, { ...EMPTY, size: 2 })).toBe(true);
  });

  it("keeps a recipe that holds the ingredient picked, and only it", () => {
    const held = { ...EMPTY, slots: [TWO[2][0][0], null, null] };
    const other = { ...EMPTY, slots: [OTHER, null, null] };
    expect(matches(TWO, held)).toBe(true);
    expect(matches(TWO, other)).toBe(false);
  });

  it("hides an expedition's craft until its switch is on", () => {
    expect(matches(EXPEDITION, EMPTY)).toBe(false);
    expect(matches(EXPEDITION, { ...EMPTY, expeditions: true })).toBe(true);
  });
});

describe("the address of a recipe page", () => {
  it("starts the form on the item ?want= names", () => {
    const filter = filterFor(REFINER, TWO[0]);
    expect(filter.result).toBe(TWO[0]);
  });

  it("turns the expedition switch on for an item only an expedition teaches", () => {
    const filter = filterFor(CRAFTING, EXPEDITION[0]);
    expect(filter.expeditions).toBe(true);
  });

  it("ignores ?want= an item the page makes no recipe of", () => {
    const filter = filterFor(REFINER, "NOT_AN_ITEM");
    expect(filter).toEqual(EMPTY);
  });

  it("opens the card ?result= names, an ingredient's too", () => {
    const card = cardFor(REFINER, TWO[2][0][0]);
    expect(card).toBe(TWO[2][0][0]);
    expect(cardFor(REFINER, "NOT_AN_ITEM")).toBeNull();
  });
});

describe("an item in the page's language", () => {
  it("takes the language's texts and keeps English where one is missing", () => {
    const id = TWO[0];
    const texts = { names: { [id]: "Имя" }, subtitles: {}, descriptions: {} };
    const item = itemOf(id, texts);
    expect(item.name).toBe("Имя");
    expect(item.subtitle).toBe(STORED[id].subtitle);
  });
});
