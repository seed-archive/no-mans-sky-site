import type { TreeNode as SharedNode } from "@seed-archive/ui/crafting";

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

// A loop as the shared drawing takes it, each item by its id in the recipe
// book, so its name, picture and card come from there; a count of 0 prints none.
export function sharedLoop(node: TreeNode): SharedNode {
  const [, amount, , id] = node.item;
  return {
    item: id,
    amount: { n: amount > 0 ? amount : null },
    parts: node.parts.map(sharedLoop),
    byproducts: [],
  };
}
