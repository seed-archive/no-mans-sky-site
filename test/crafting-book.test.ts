import { describe, expect, it } from "vitest";
import { tree } from "@seed-archive/ui/crafting";

import { STORED, bookOf, stationRows } from "../lib/crafting";

// The book every recipe tree reads: a tree takes an item's first recipe, so the
// first must be the way a player would choose, the cheapest in its ingredients.
const BOOK = bookOf(
  { stations: {}, expedition: (number) => `Expedition ${number}` },
  (path) => path,
  {},
);

// An item made both at the Nutrient Processor and by hand, the dish dearer than
// what crafting by hand takes: Carbon Nanotubes (from Chewy Wires, or from
// Carbon).
const DEAR = stationRows("cooking").find((row) =>
  stationRows("crafting").some(
    (other) =>
      other[0] === row[0] &&
      other[4] === null &&
      other[2].reduce((sum, [id, n]) => sum + n * STORED[id].value, 0) <
        row[2].reduce((sum, [id, n]) => sum + n * STORED[id].value, 0),
  ),
)!;
const BY_HAND = stationRows("crafting").find(
  (row) => row[0] === DEAR[0] && row[4] === null,
)!;

describe("the book of every recipe", () => {
  it("draws an item's tree from its cheapest recipe, not the first station's", () => {
    const drawn = tree(BOOK, DEAR[0]);
    const parts = drawn.parts.map((part) => part.item);
    expect(parts).toEqual(BY_HAND[2].map(([id]) => id));
  });
});
