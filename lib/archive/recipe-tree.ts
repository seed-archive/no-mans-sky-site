import { STATIONS, STORED, stationRows, type RecipeRow } from "@/lib/crafting";

// An item as a tree prints it: its name, how many (0 prints no count), its tile.
export type TreeItem = [string, number, number | null];

// An item's recipe as a tree, drawn as the game draws "Item Assembly Steps", in two
// depths: Short, the last step alone; Full, every step down to what you gather,
// through the Nutrient Processor, the refiners, and crafting by hand. The item
// card of the recipe pages draws it (`RecipeTreeSwitch`).

// A node: the item as the tree prints it, and what it takes.
export type TreeNode = { item: TreeItem; parts: TreeNode[] };

// How deep a full tree goes before it stops: our own choice, deeper than any
// chain the game's tables need for a dish.
const FULL_DEPTH = 6;

type Way = { row: RecipeRow };

// Every recipe of each item across the stations, an expedition's crafts left
// out, since a player cannot learn them now.
const ways = new Map<string, Way[]>();
for (const station of STATIONS) {
  for (const row of stationRows(station)) {
    if (row[4] === null) {
      ways.set(row[0], [...(ways.get(row[0]) ?? []), { row }]);
    }
  }
}

const valueOf = (id: string) => STORED[id]?.value ?? 0;

// What one of `id` costs at base value made the cheapest way, and that way: a
// substance is gathered, so it stays a leaf, and a product is made only when its
// ingredients cost less than the product itself.
function cheapest(id: string, path: string[]): { cost: number; way?: Way } {
  let best: { cost: number; way?: Way } = { cost: valueOf(id) };
  if (STORED[id]?.substance || path.length >= FULL_DEPTH || path.includes(id)) {
    return best;
  }
  for (const way of ways.get(id) ?? []) {
    const [, amount, parts] = way.row;
    const cost =
      parts.reduce(
        (sum, [part, count]) =>
          sum + count * cheapest(part, [...path, id]).cost,
        0,
      ) / amount;
    if (cost < best.cost) {
      best = { cost, way };
    }
  }
  return best;
}

// The tree of `row`: its last step alone, or every step, the first one being this
// recipe and the rest the cheapest. `names`: the items' names in the page's
// language, by id; an item without one keeps its English name.
export function recipeTrees(row: RecipeRow, names: Record<string, string>) {
  const node = (
    id: string,
    amount: number,
    way: Way | undefined,
    parts: (part: string, count: number) => TreeNode,
  ): TreeNode => {
    const batches = way ? Math.ceil(amount / way.row[1]) : 0;
    return {
      item: [
        names[id] ?? STORED[id]?.name ?? id,
        amount,
        STORED[id]?.tile ?? null,
      ],
      parts: way
        ? way.row[2].map(([part, count]) => parts(part, count * batches))
        : [],
    };
  };
  const full = (id: string, amount: number, path: string[]): TreeNode =>
    node(id, amount, cheapest(id, path).way, (part, count) =>
      full(part, count, [...path, id]),
    );
  const way = { row };
  return {
    short: node(row[0], row[1], way, (part, count) =>
      node(part, count, undefined, () => ({ item: ["", 0, null], parts: [] })),
    ),
    full: node(row[0], row[1], way, (part, count) =>
      full(part, count, [row[0]]),
    ),
  };
}
