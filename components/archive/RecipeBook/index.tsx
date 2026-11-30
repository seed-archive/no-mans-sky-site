"use client";

import { Suspense, useMemo, type FC } from "react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { RecipeFinder, useCrafting } from "@seed-archive/ui/crafting";

import { Article } from "@/components/archive/Article";
import { Crafting } from "@/components/archive/Crafting";
import {
  SLOTS,
  stationRecipes,
  type RecipeTexts,
  type Station,
} from "@/lib/crafting";

// The refiner a recipe needs, by its count of ingredients: the Portable takes one,
// the Medium two, the Large three (the owner, 2026-11-08).
const REFINERS = ["", "recipes.portable", "recipes.medium", "recipes.large"];

type Filter = { size: number; expeditions: boolean };

interface IFinderProps {
  station: Station;
  asked: string | null;
}

// The station's recipes found by what you have and what you want; on the
// refiner page the refiner picked limits the slots, and the crafts only an
// expedition teaches wait behind their switch. `asked`: the item the address
// asks for (`?want=<id>`, its home), which the shared search starts from; an
// item only an expedition teaches here starts with that switch on.
const Finder: FC<IFinderProps> = ({ station, asked }) => {
  const intl = useIntl();
  const { book } = useCrafting();
  const recipes = useMemo(() => stationRecipes(book, station), [book, station]);
  const { control } = useForm<Filter>({
    defaultValues: {
      size: SLOTS,
      expeditions:
        asked !== null &&
        recipes.some((recipe) => recipe.out[0].item === asked) &&
        recipes.every(
          (recipe) => recipe.out[0].item !== asked || recipe.unlock,
        ),
    },
  });
  const { size, expeditions } = useWatch({ control }) as Filter;
  const expeditionCount = recipes.filter((recipe) => recipe.unlock).length;
  const shown = useMemo(
    () =>
      recipes.filter(
        (recipe) => recipe.in.length <= size && (expeditions || !recipe.unlock),
      ),
    [recipes, size, expeditions],
  );
  return (
    <Stack spacing={2}>
      {station === "refiner" ? (
        <Controller
          name="size"
          control={control}
          render={({ field }) => (
            <ToggleButtonGroup
              exclusive
              size="small"
              value={field.value}
              onChange={(_, value: number | null) =>
                value !== null && field.onChange(value)
              }
            >
              {[1, 2, 3].map((count) => (
                <ToggleButton key={count} value={count}>
                  {intl.formatMessage({ id: REFINERS[count] })}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}
        />
      ) : null}
      {expeditionCount ? (
        <Controller
          name="expeditions"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Switch
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                />
              }
              label={
                <FormattedMessage
                  id="recipes.expeditions"
                  values={{ count: expeditionCount }}
                />
              }
            />
          )}
        />
      ) : null}
      {/* A smaller refiner has fewer slots: the finder starts again with them. */}
      <RecipeFinder
        key={`${size}:${expeditions}`}
        slots={size}
        recipes={shown}
      />
    </Stack>
  );
};

// The search with the item the address asks for. The address is read in the
// browser only, so the page stays static: the server draws the search without
// it, and the browser draws it again from the address.
const AskedFinder: FC<{ station: Station }> = ({ station }) => (
  <Finder station={station} asked={useSearchParams().get("want")} />
);

export interface IRecipeBookProps {
  html: string;
  station: Station;
  // The items' texts in the page's language (`recipeTexts`).
  texts: RecipeTexts;
}

export const RecipeBook: FC<IRecipeBookProps> = ({ html, station, texts }) => (
  <Crafting texts={texts}>
    <Article
      html={html}
      widgets={{
        book: () => (
          <Suspense fallback={<Finder station={station} asked={null} />}>
            <AskedFinder station={station} />
          </Suspense>
        ),
      }}
    />
  </Crafting>
);
