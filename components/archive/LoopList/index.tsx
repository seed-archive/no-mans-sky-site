"use client";

import { useMemo, type FC } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { CraftingProvider, type Sheet } from "@seed-archive/ui/crafting";

import { BASE_PATH } from "@/lib/site";

import { LoopCard } from "./loop-card";
import { LOOP_SHEET, loopBook, type LoopGroup } from "./loop";

export type { LoopGroup } from "./loop";

export interface ILoopListProps {
  groups: LoopGroup[];
  sprite: Sheet;
  note: string;
}

// The refiner loops of a guide, drawn by the shared `TreeDrawing` from a book of
// their own.
export const LoopList: FC<ILoopListProps> = ({ groups, sprite, note }) => {
  const book = useMemo(() => loopBook(groups), [groups]);
  const sheets = useMemo(() => ({ [LOOP_SHEET]: sprite }), [sprite]);
  return (
    <CraftingProvider book={book} sheets={sheets} basePath={BASE_PATH}>
      <Stack spacing={2}>
        {groups.map((group, at) => (
          <LoopCard key={at} group={group} />
        ))}
        <Typography variant="caption" color="text.secondary">
          {note}
        </Typography>
      </Stack>
    </CraftingProvider>
  );
};
