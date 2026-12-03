import {
  SLOTS,
  STORED,
  type RecipeRow,
  type RecipeTexts,
} from "@/lib/crafting";

// The filter of a recipe page: the ingredients picked, the result wanted, the
// refiner's slots (the Large's three by default), and whether the crafts only an
// expedition teaches are shown.
export type Filter = {
  slots: (string | null)[];
  result: string | null;
  size: number;
  expeditions: boolean;
};

export const EMPTY: Filter = {
  slots: [null, null, null],
  result: null,
  size: SLOTS,
  expeditions: false,
};

// Whether a recipe fits the refiner picked, is shown by the expedition switch,
// holds every ingredient picked, each as often as picked, and gives the result
// picked.
export function matches(row: RecipeRow, filter: Filter) {
  if (row[2].length > filter.size) {
    return false;
  }
  if (!filter.expeditions && row[4] !== null) {
    return false;
  }
  if (filter.result && row[0] !== filter.result) {
    return false;
  }
  const left = row[2].map((part) => part[0]);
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

// The filter the address asks for: `?want=<id>`, the item's home, starts on that
// result, with the expedition switch on where only an expedition teaches it here.
// An item the page makes no recipe of is ignored.
export function filterFor(rows: RecipeRow[], want: string | null): Filter {
  const ways = rows.filter((row) => row[0] === want);
  if (!want || !ways.length) {
    return EMPTY;
  }
  return {
    ...EMPTY,
    result: want,
    expeditions: ways.every((row) => row[4] !== null),
  };
}

// The card the address opens, `?result=<id>`: an item the page's recipes name,
// or none.
export function cardFor(rows: RecipeRow[], result: string | null) {
  return result &&
    rows.some(
      (row) => row[0] === result || row[2].some((part) => part[0] === result),
    )
    ? result
    : null;
}

// An item of the page in its language: a text missing keeps its English.
export type Item = {
  name: string;
  subtitle: string;
  description: string;
  value: number;
  tile: number | null;
  food: (typeof STORED)[string]["food"];
};

export function itemOf(id: string, texts: RecipeTexts): Item {
  const stored = STORED[id];
  return {
    name: texts.names[id] ?? stored?.name ?? id,
    subtitle: texts.subtitles[id] ?? stored?.subtitle ?? "",
    description: texts.descriptions[id] ?? stored?.description ?? "",
    value: stored?.value ?? 0,
    tile: stored?.tile ?? null,
    food: stored?.food ?? null,
  };
}
