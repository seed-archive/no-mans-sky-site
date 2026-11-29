import type { Book, TreeNode as SharedNode } from "@seed-archive/ui/crafting";

import type { ItemPart } from "@/lib/archive/statistics-format";

// A loop as the generator writes it: what a round makes on top, what it takes
// under it, down to the start that comes back. The shared `tree` cuts a loop
// where an item comes again, so the generator builds it and the page draws it.
export type TreeNode = { item: ItemPart; parts: TreeNode[] };

export type LoopVariant = {
  tree: TreeNode;
  start: number;
  value: number;
  minutes: number;
  hour: number;
};
// `path`: the circle in words, the start first and last.
export type LoopGroup = { path: string; variants: LoopVariant[] };

// The loops' sheet, as their book names it.
export const LOOP_SHEET = "loop";

const each = (node: TreeNode, visit: (node: TreeNode) => void) => {
  visit(node);
  node.parts.forEach((part) => each(part, visit));
};

// The book of a guide's loops: each item named by its name in the page's
// language, with its picture; no recipes, since a loop is drawn as written.
export function loopBook(groups: LoopGroup[]): Book {
  const items: Book["items"] = {};
  for (const group of groups) {
    for (const variant of group.variants) {
      each(variant.tree, ({ item: [name, , tile] }) => {
        items[name] ??= {
          name,
          ...(tile === null ? {} : { icon: { sheet: LOOP_SHEET, tile } }),
        };
      });
    }
  }
  return { recipes: [], items };
}

// A loop as the shared drawing takes it, each item by its name; a count of 0
// prints none.
export function sharedLoop(node: TreeNode): SharedNode {
  const [name, amount] = node.item;
  return {
    item: name,
    amount: { n: amount > 0 ? amount : null },
    parts: node.parts.map(sharedLoop),
    byproducts: [],
  };
}
