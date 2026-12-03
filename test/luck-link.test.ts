import { describe, expect, it } from "vitest";

import {
  itemFor,
  luckHref,
  luckItemOf,
  type LuckItem,
} from "../lib/archive/luck-link";
import { shipLuckItem, toolLuckItem } from "../lib/archive/read/stats";

// The query of an address, as Next.js hands it to a page.
function queryOf(href: string) {
  return Object.fromEntries(new URL(href, "https://example.test").searchParams);
}

// A record's item through its link and back into the calculator's form.
function trip(item: LuckItem, types: string[]) {
  return itemFor(types, luckItemOf(queryOf(luckHref(item))));
}

// A rifle found at class A with three supercharged slots; the record also keeps
// the four it opens at S.
const RIFLE = {
  body: "rifle",
  class: "A",
  natural_supercharged: [
    [6, 2],
    [5, 3],
    [6, 1],
  ],
  supercharged: [
    [6, 2],
    [5, 3],
    [6, 1],
    [6, 3],
  ],
  base_damage: 25,
  base_scanner: 10,
};

const INTERCEPTOR = {
  hull: "interceptor",
  class: "S",
  supercharged: [
    [9, 0],
    [8, 0],
    [9, 1],
    [8, 1],
  ],
  natural_supercharged: null,
  base_damage: 40,
  base_shield: 20,
  base_hyperdrive: 30,
  base_agile: 10,
  model_draw_1: 0.25,
  model_draw_2: 0.75,
};

describe("a record opens How lucky am I with its own item", () => {
  it("fills a tool's tab, type, class, found slots and card numbers", () => {
    const item = toolLuckItem(RIFLE);
    expect(item?.tab).toBe("multitool");
    expect(item?.klass).toBe(2);
    expect(item?.cells).toEqual(RIFLE.natural_supercharged);
    // Scanner Range of a bare tool is 200 × (1 + base%).
    expect(item?.fields.scanner).toBe("220.0");
    const form = trip(item as LuckItem, ["pistol", "rifle"]);
    expect(form).toEqual(item);
  });

  it("fills an Interceptor's own tab with the four numbers of its card", () => {
    const item = shipLuckItem(INTERCEPTOR);
    expect(item?.tab).toBe("interceptor");
    expect(item?.cells).toEqual(INTERCEPTOR.supercharged);
    expect(Object.keys(item?.fields ?? {})).toEqual([
      "damage",
      "shield",
      "hyperdrive",
      "agile",
    ]);
    const form = trip(item as LuckItem, ["interceptor"]);
    expect(form).toEqual(item);
  });

  it("gives a staff its own tab", () => {
    const item = toolLuckItem({ ...RIFLE, body: "staff", class: "S" });
    expect(item?.tab).toBe("staff");
  });
});

describe("an address the calculator does not know", () => {
  it("opens the form as it is without a type or a class", () => {
    const item = luckItemOf({ tab: "multitool", type: "rifle" });
    expect(item).toBeNull();
  });

  it("leaves a type out of a tab that does not list it", () => {
    const item = luckItemOf({ tab: "ship", type: "rifle", class: "S" });
    const form = itemFor(["fighter", "hauler"], item);
    expect(form).toBeNull();
  });

  it("drops a field no form asks for and a slot that is no number", () => {
    const item = luckItemOf({
      tab: "multitool",
      type: "rifle",
      class: "C",
      cells: "6.2_a.b_7",
      damage: "120.5",
      speed: "9",
      scanner: "far",
    });
    expect(item?.cells).toEqual([[6, 2]]);
    expect(item?.fields).toEqual({ damage: "120.5" });
  });
});
