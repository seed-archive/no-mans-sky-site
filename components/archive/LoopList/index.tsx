"use client";

import type { FC } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Book } from "@seed-archive/ui/crafting";

import { Crafting } from "@/components/archive/Crafting";

import { LoopCard } from "./loop-card";
import type { LoopGroup } from "./loop";

export type { LoopGroup } from "./loop";

export interface ILoopListProps {
  groups: LoopGroup[];
  note: string;
  // The loops' slice of the recipe book in the page's language (`treeSlice`).
  book: Book;
}

// The refiner loops of a guide, drawn by the shared `TreeDrawing` under the
// slice, so a click on an item opens its card.
export const LoopList: FC<ILoopListProps> = ({ groups, note, book }) => (
  <Crafting book={book}>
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
