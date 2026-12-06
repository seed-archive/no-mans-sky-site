"use client";

import type { FC } from "react";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { RecipeTree, type Book } from "@seed-archive/ui/crafting";

import { Crafting } from "@/components/archive/Crafting";

// One dish of a guide: its id, its name, and what it raises.
export type DishCard = { id: string; name: string; caption: string };

export interface IDishListProps {
  dishes: DishCard[];
  note: string;
  // The dishes' slice of the recipe book in the page's language (`treeSlice`).
  book: Book;
}

// The dishes of a Crafting guide, each with its whole recipe down to what you
// gather; a click on an item opens its card.
export const DishList: FC<IDishListProps> = ({ dishes, note, book }) => (
  <Crafting book={book}>
    <Stack spacing={2}>
      {dishes.map((dish) => (
        <Card key={dish.id} variant="outlined" sx={{ p: 2 }}>
          <RecipeTree
            item={dish.id}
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
        {note}
      </Typography>
    </Stack>
  </Crafting>
);
