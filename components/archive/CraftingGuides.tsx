"use client";

import { useState } from "react";
import { FormattedMessage } from "react-intl";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Collapse from "@mui/material/Collapse";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  RecipeTree,
  TreeDrawing,
  type Book,
  type Sheet,
  type TreeNode as SharedNode,
} from "@seed-archive/ui/crafting";

import { useBook } from "@/components/archive/RecipeBook";
import { FULL_DEPTH, SHEETS, choose } from "@/lib/crafting";
import type { ItemPart } from "@/lib/archive/statistics-format";
import { BASE_PATH } from "@/lib/site";

// The recipe trees of the Crafting guides, drawn by the shared components: a
// dish with its whole recipe (`RecipeTree`), and the refiner loops
// (`TreeDrawing`), which the generator builds itself.

// One dish of a guide: its id, its name, and what it raises.
export type DishCard = { id: string; name: string; caption: string };

export function DishList(props: { dishes: DishCard[]; note: string }) {
  const book = useBook();
  return (
    <Stack spacing={2}>
      {props.dishes.map((dish) => (
        <Card key={dish.id} variant="outlined" sx={{ p: 2 }}>
          <RecipeTree
            book={book}
            sheets={SHEETS}
            basePath={BASE_PATH}
            item={dish.id}
            choose={choose}
            depth={FULL_DEPTH}
            initial="full"
            title={
              <>
                <Typography variant="h6" component="h3">
                  {dish.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {dish.caption}
                </Typography>
              </>
            }
          />
        </Card>
      ))}
      <Typography variant="caption" color="text.secondary">
        {props.note}
      </Typography>
    </Stack>
  );
}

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

// The loop's sheet, as the book names it.
const LOOP_SHEET = "loop";

// A loop as the shared drawing takes it: each item named by its name, in a book
// of its own that holds the names and pictures; a count of 0 prints none.
function sharedLoop(root: TreeNode): { node: SharedNode; book: Book } {
  const items: Book["items"] = {};
  const convert = (node: TreeNode): SharedNode => {
    const [name, amount, tile] = node.item;
    items[name] ??= {
      name,
      ...(tile === null ? {} : { icon: { sheet: LOOP_SHEET, tile } }),
    };
    return {
      item: name,
      amount: { n: amount > 0 ? amount : null },
      parts: node.parts.map(convert),
      byproducts: [],
    };
  };
  const node = convert(root);
  return { node, book: { recipes: [], items } };
}

function LoopTree(props: { tree: TreeNode; sprite: Sheet }) {
  const { node, book } = sharedLoop(props.tree);
  return (
    <TreeDrawing
      book={book}
      sheets={{ [LOOP_SHEET]: props.sprite }}
      basePath={BASE_PATH}
      node={node}
    />
  );
}

function Gain(props: { variant: LoopVariant }) {
  return (
    <Typography variant="body2">
      <FormattedMessage
        id="recipes.gain"
        values={{
          value: props.variant.value.toLocaleString("en"),
          start: props.variant.start.toLocaleString("en"),
          minutes: props.variant.minutes.toLocaleString("en"),
          hour: props.variant.hour.toLocaleString("en"),
        }}
      />
    </Typography>
  );
}

// One circle of refiner recipes, titled by what it makes: its best variant
// drawn, the others behind a button at the bottom right, each with its own tree
// and gain.
function LoopCard(props: { group: LoopGroup; sprite: Sheet }) {
  const [open, setOpen] = useState(false);
  const [best, ...others] = props.group.variants;
  return (
    <Card variant="outlined" sx={{ p: 2 }}>
      <Typography variant="h6" component="h3">
        {best.tree.item[0]}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {props.group.path}
      </Typography>
      <Box sx={{ color: "text.secondary" }}>
        <Gain variant={best} />
      </Box>
      <LoopTree tree={best.tree} sprite={props.sprite} />
      {others.length ? (
        <>
          <Collapse in={open} unmountOnExit>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {others.map((variant, at) => (
                <Box key={at}>
                  <Box sx={{ color: "text.secondary" }}>
                    <Gain variant={variant} />
                  </Box>
                  <LoopTree tree={variant.tree} sprite={props.sprite} />
                </Box>
              ))}
            </Stack>
          </Collapse>
          <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
            <Button size="small" onClick={() => setOpen(!open)}>
              <FormattedMessage
                id={open ? "recipes.hideVariants" : "recipes.showVariants"}
                values={{ count: others.length }}
              />
            </Button>
          </Stack>
        </>
      ) : null}
    </Card>
  );
}

export function LoopList(props: {
  groups: LoopGroup[];
  sprite: Sheet;
  note: string;
}) {
  return (
    <Stack spacing={2}>
      {props.groups.map((group, at) => (
        <LoopCard key={at} group={group} sprite={props.sprite} />
      ))}
      <Typography variant="caption" color="text.secondary">
        {props.note}
      </Typography>
    </Stack>
  );
}
