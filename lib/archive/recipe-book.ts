import {
  SLOTS,
  STORED,
  stationRows,
  type RecipeRow,
  type RecipeTexts,
  type Station,
} from "@/lib/crafting";

// Where a recipe is made, the first dropdown of a recipe page: a refiner by its
// size, the Nutrient Processor, or the crafting menu.
export enum Bench {
  PORTABLE = "PORTABLE",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
  COOKING = "COOKING",
  HAND = "HAND",
}

// The station whose recipes a bench makes.
const STATION_OF: Record<Bench, Station> = {
  [Bench.PORTABLE]: "refiner",
  [Bench.MEDIUM]: "refiner",
  [Bench.LARGE]: "refiner",
  [Bench.COOKING]: "cooking",
  [Bench.HAND]: "crafting",
};

// A bench in the address, `?station=<slug>`: its English name, lower case, with
// dashes (the portal's docs/crafting.md, The recipe tool).
const BENCH_SLUGS: Record<Bench, string> = {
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

// The ingredients a bench takes: the Portable Refiner one, the Medium two, the
// Large three (the owner, 2026-11-08); the Nutrient Processor and the crafting
// menu up to three.
export const BENCH_SLOTS: Record<Bench, number> = {
  [Bench.PORTABLE]: 1,
  [Bench.MEDIUM]: 2,
  [Bench.LARGE]: 3,
  [Bench.COOKING]: SLOTS,
  [Bench.HAND]: SLOTS,
};

// The benches of a station, in the order of the dropdown, and the one a page
// starts on for it: the Large Refiner, which makes every refiner recipe.
const BENCHES: Record<Station, Bench[]> = {
  refiner: [Bench.PORTABLE, Bench.MEDIUM, Bench.LARGE],
  cooking: [Bench.COOKING],
  crafting: [Bench.HAND],
};

export function benchesOf(stations: Station[]): Bench[] {
  return stations.flatMap((station) => BENCHES[station]);
}

export function benchOf(station: Station): Bench {
  return BENCHES[station].at(-1)!;
}

// A recipe of a page with the station that makes it.
export type Way = { station: Station; row: RecipeRow };

// Every recipe of a page's stations, in the stations' order.
export function waysOf(stations: Station[]): Way[] {
  return stations.flatMap((station) =>
    stationRows(station).map((row) => ({ station, row })),
  );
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
  return {
    bench,
    slots: [null, null, null],
    result: null,
    expeditions: false,
  };
}

// Whether a recipe is made at the bench picked and fits it, is shown by the
// expedition switch, holds every ingredient picked, each as often as picked, and
// gives the result picked.
export function matches(way: Way, filter: Filter) {
  const [result, , parts, , expedition] = way.row;
  if (!madeAt(way, filter.bench)) {
    return false;
  }
  if (!filter.expeditions && expedition !== null) {
    return false;
  }
  if (filter.result && result !== filter.result) {
    return false;
  }
  const left = parts.map((part) => part[0]);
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

// Whether a recipe is made at a bench and fits it.
export function madeAt(way: Way, bench: Bench) {
  return (
    way.station === STATION_OF[bench] && way.row[2].length <= BENCH_SLOTS[bench]
  );
}

// The bench an item's recipes are shown at when the address names none: the
// station that makes it the most ways, the first of the page's stations on a tie.
function homeBench(made: Way[]): Bench {
  const stations = [...new Set(made.map((way) => way.station))];
  const counts = stations.map(
    (station) => made.filter((way) => way.station === station).length,
  );
  return benchOf(stations[counts.indexOf(Math.max(...counts))]);
}

// The filter the address asks for, `?station=<slug>&want=<id>`, on a page with
// these benches (the portal's docs/crafting.md, The recipe tool):
// - an unknown or missing station opens the first bench, or, with a want and no
//   station, the bench the item is made at the most ways;
// - want, an item id in any case, picks that item, with the expedition switch on
//   where only an expedition teaches it there; a want not made at that bench is
//   ignored.
export function filterFor(
  ways: Way[],
  benches: Bench[],
  station: string | null,
  want: string | null,
): Filter {
  const id = want?.toUpperCase() ?? null;
  const named = benches.find((bench) => BENCH_SLUGS[bench] === station);
  const made = ways.filter((way) => way.row[0] === id);
  const bench =
    named ?? (made.length && !station ? homeBench(made) : benches[0]);
  const here = made.filter((way) => madeAt(way, bench));
  if (!here.length) {
    return emptyAt(bench);
  }
  return {
    ...emptyAt(bench),
    result: id,
    expeditions: here.every((way) => way.row[4] !== null),
  };
}

// The address of a filter: the bench always, the item when one is picked.
export function addressOf(filter: Filter) {
  const query = new URLSearchParams({ station: BENCH_SLUGS[filter.bench] });
  if (filter.result) {
    query.set("want", filter.result.toLowerCase());
  }
  return `?${query}`;
}

// The card the address opens, `?result=<id>`: an item the page's recipes name,
// or none.
export function cardFor(ways: Way[], result: string | null) {
  return result &&
    ways.some(
      ({ row }) =>
        row[0] === result || row[2].some((part) => part[0] === result),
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
