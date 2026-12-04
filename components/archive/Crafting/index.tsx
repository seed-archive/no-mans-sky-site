"use client";

import { useCallback, useMemo, type FC, type ReactNode } from "react";
import { useIntl } from "react-intl";
import { CraftingProvider } from "@seed-archive/ui/crafting";

import { ItemFacts } from "@/components/archive/Crafting/item-facts";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SHEETS, bookOf, type RecipeTexts } from "@/lib/crafting";
import { localPath } from "@/lib/i18n/languages";
import { BASE_PATH } from "@/lib/site";

export interface ICraftingProps {
  // The items' texts in the page's language, by id (`recipeTexts`, read on the
  // server); a text missing keeps its English.
  texts: RecipeTexts;
  // A click on an item in a tree, handed to the page's own card; without it the
  // package opens its card.
  onOpen?: (item: string) => void;
  children: ReactNode;
}

// The crafting of a page: the book of every recipe in the page's language (its
// items, the stations and an expedition's blueprint named in it, every item
// linking to its home), its one sheet, and the game's facts in an item's card.
export const Crafting: FC<ICraftingProps> = ({ texts, onOpen, children }) => {
  const intl = useIntl();
  const language = useLanguage();
  const book = useMemo(
    () =>
      bookOf(
        {
          stations: {
            "refiner-portable": intl.formatMessage({
              id: "recipes.stationPortable",
            }),
            "refiner-medium": intl.formatMessage({
              id: "recipes.stationMedium",
            }),
            "refiner-large": intl.formatMessage({ id: "recipes.stationLarge" }),
            cooking: intl.formatMessage({ id: "recipes.stationCooking" }),
            crafting: intl.formatMessage({ id: "recipes.stationCrafting" }),
          },
          expedition: (number) =>
            intl.formatMessage({ id: "recipes.expedition" }, { number }),
        },
        (path) => `${BASE_PATH}${localPath(language, path)}`,
        texts.names,
      ),
    [intl, language, texts],
  );
  const facts = useCallback(
    (item: string) => <ItemFacts item={item} texts={texts} />,
    [texts],
  );
  return (
    <CraftingProvider
      book={book}
      sheets={SHEETS}
      basePath={BASE_PATH}
      facts={facts}
      onOpen={onOpen}
    >
      {children}
    </CraftingProvider>
  );
};
