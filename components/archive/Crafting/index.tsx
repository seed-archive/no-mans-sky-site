"use client";

import { useState, type FC, type ReactNode } from "react";
import { CraftingProvider, type Book } from "@seed-archive/ui/crafting";

import { RecipeCard, type OpenCard } from "@/components/archive/RecipeCard";
import { BASE_PATH } from "@/lib/site";

export interface ICraftingProps {
  // The slice of the recipe book the page draws, built on the server in the
  // page's language (`treeSlice`): its items' whole trees.
  book: Book;
  children: ReactNode;
}

// The crafting of a guide: its trees read their slice, and a click on an item
// opens the item's card, whose slice comes from its endpoint.
export const Crafting: FC<ICraftingProps> = ({ book, children }) => {
  const [open, setOpen] = useState<OpenCard | null>(null);
  return (
    <CraftingProvider
      book={book}
      basePath={BASE_PATH}
      onOpen={(id) => setOpen({ id, item: book.items[id] ?? { name: id } })}
    >
      {children}
      {open ? (
        <RecipeCard
          card={open}
          onOpen={setOpen}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </CraftingProvider>
  );
};
