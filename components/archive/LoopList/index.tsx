"use client";

import type { FC } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { Crafting } from "@/components/archive/Crafting";
import type { RecipeTexts } from "@/lib/crafting";

import { LoopCard } from "./loop-card";
import type { LoopGroup } from "./loop";

export type { LoopGroup } from "./loop";

export interface ILoopListProps {
  groups: LoopGroup[];
  note: string;
  // The items' texts in the page's language (`recipeTexts`).
  texts: RecipeTexts;
}

// The refiner loops of a guide, drawn by the shared `TreeDrawing` under the
// recipe book, so a click on an item opens its card.
export const LoopList: FC<ILoopListProps> = ({ groups, note, texts }) => (
  <Crafting texts={texts}>
    <Stack spacing={2}>
      {groups.map((group, at) => (
        <LoopCard key={at} group={group} />
      ))}
      <Typography variant="caption" color="text.secondary">
        {note}
      </Typography>
    </Stack>
  </Crafting>
);
