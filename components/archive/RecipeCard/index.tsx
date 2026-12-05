"use client";

import type { FC, ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  ItemCard,
  madeBy,
  type CardSlice,
  type Item,
} from "@seed-archive/ui/crafting";

import { useCardSlice } from "@/components/archive/RecipeCard/queries";
import { ExpeditionNote } from "@/components/archive/RecipeCard/rows";
import { expeditionOf } from "@/lib/archive/recipe-book";

// The card that is open: the item's id, and the item as the slice it was
// clicked in names it, so its picture and name show at once.
export type OpenCard = { id: string; item: Item };

export interface IRecipeCardProps {
  card: OpenCard;
  onOpen: (card: OpenCard) => void;
  onClose: () => void;
  // A page's own buttons under the item's makers and users (the recipe pages
  // fill their form with them), drawn from the card's slice.
  actions?: (slice: CardSlice) => { makers?: ReactNode; users?: ReactNode };
}

// An item's card: the shared `ItemCard` (the portal's docs/crafting.md, The
// item card) over the item's slice, asked of its endpoint; the site gives its
// kind, the expedition that teaches it, its description, sell value and a
// dish's bonus, all formatted on the server (`item.facts`). Rendered under a
// `CraftingProvider`.
export const RecipeCard: FC<IRecipeCardProps> = ({
  card,
  onOpen,
  onClose,
  actions,
}) => {
  const query = useCardSlice(card.id);
  const slice = query.data;
  // The item as its own slice names it, once here.
  const item = slice?.items[card.id] ?? card.item;
  const facts = item.facts ?? {};
  const first = slice ? madeBy(slice, card.id)[0] : undefined;
  return (
    <ItemCard
      item={item}
      slice={slice}
      error={query.isError}
      onOpen={(id) => onOpen({ id, item: slice?.items[id] ?? { name: id } })}
      onClose={onClose}
      header={
        <Box>
          <Typography variant="body2" color="text.secondary">
            {facts.subtitle}
          </Typography>
          <ExpeditionNote expedition={first ? expeditionOf(first) : null} />
        </Box>
      }
      facts={
        <Stack spacing={1}>
          {facts.description ? (
            <Typography variant="body2">{facts.description}</Typography>
          ) : null}
          <Typography variant="body2">{facts.sells}</Typography>
          {facts.food ? (
            <Typography variant="body2">{facts.food}</Typography>
          ) : null}
        </Stack>
      }
      actions={slice && actions ? actions(slice) : undefined}
    />
  );
};
