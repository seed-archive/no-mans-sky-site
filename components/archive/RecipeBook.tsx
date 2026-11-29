"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { RecipeFinder, type Book, type Depth } from "@seed-archive/ui/crafting";

import { Article } from "@/components/archive/Article";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  FULL_DEPTH,
  SHEETS,
  SLOTS,
  STORED,
  bookOf,
  choose,
  type Station,
} from "@/lib/crafting";
import { localPath } from "@/lib/i18n/languages";
import { BASE_PATH } from "@/lib/site";

// The refiner a recipe needs, by its count of ingredients: the Portable takes one,
// the Medium two, the Large three (the owner, 2026-11-08).
const REFINERS = ["", "recipes.portable", "recipes.medium", "recipes.large"];

// The book of the page's language: the stations and an expedition's blueprint
// named in it, every item linking to its home.
export function useBook(station?: Station): Book {
  const intl = useIntl();
  const language = useLanguage();
  return useMemo(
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
        station,
      ),
    [intl, language, station],
  );
}

// What the game says of an item, in its card between its recipes and what it
// goes into: its kind, its description, what it sells for, and a dish's bonus.
function ItemFacts(props: { id: string }) {
  const item = STORED[props.id];
  return item ? (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        {item.subtitle}
      </Typography>
      <Typography variant="body2">{item.description}</Typography>
      <Typography variant="body2">
        <FormattedMessage
          id="recipes.value"
          values={{ value: item.value.toLocaleString("en") }}
        />
      </Typography>
      {item.food ? (
        <Typography variant="body2">
          <FormattedMessage
            id="recipes.food"
            values={{
              stat: item.food.stat,
              bonus: item.food.bonus,
              minutes: Math.round(item.food.seconds / 60),
            }}
          />
        </Typography>
      ) : null}
    </Stack>
  ) : null;
}

// A dish that raises a scan by +6,000% or more opens its tree whole.
const initialOf = (id: string): Depth =>
  STORED[id]?.food?.full ? "full" : "short";

type Filter = { size: number; expeditions: boolean };

// The station's recipes found by what you have and what you want; on the
// refiner page the refiner picked limits the slots, and the crafts only an
// expedition teaches wait behind their switch. `asked`: the item the address
// asks for (`?result=<id>`, its home), the result the search starts from; an
// item only an expedition teaches here starts with that switch on.
function Finder(props: { station: Station; asked: string | null }) {
  const intl = useIntl();
  const book = useBook(props.station);
  const asked =
    props.asked &&
    book.recipes.some((recipe) => recipe.out[0].item === props.asked)
      ? props.asked
      : null;
  const { control } = useForm<Filter>({
    defaultValues: {
      size: SLOTS,
      expeditions:
        asked !== null &&
        book.recipes.every(
          (recipe) => recipe.out[0].item !== asked || recipe.unlock,
        ),
    },
  });
  const { size, expeditions } = useWatch({ control }) as Filter;
  const expeditionCount = book.recipes.filter((recipe) => recipe.unlock).length;
  const shown = useMemo(
    () => ({
      items: book.items,
      recipes: book.recipes.filter(
        (recipe) => recipe.in.length <= size && (expeditions || !recipe.unlock),
      ),
    }),
    [book, size, expeditions],
  );
  return (
    <Stack spacing={2}>
      {props.station === "refiner" ? (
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
        book={shown}
        sheets={SHEETS}
        basePath={BASE_PATH}
        slots={size}
        choose={choose}
        depth={FULL_DEPTH}
        initial={initialOf}
        values={asked ? { want: asked } : undefined}
        card={(id) => <ItemFacts id={id} />}
      />
    </Stack>
  );
}

// The search with the item the address asks for. The address is read in the
// browser only, so the page stays static: the server draws the search without
// it, and the browser draws it again from the address.
function AskedFinder(props: { station: Station }) {
  const asked = useSearchParams().get("result");
  return <Finder station={props.station} asked={asked} />;
}

export function RecipeBook(props: { html: string; station: Station }) {
  return (
    <Article
      html={props.html}
      widgets={{
        book: () => (
          <Suspense fallback={<Finder station={props.station} asked={null} />}>
            <AskedFinder station={props.station} />
          </Suspense>
        ),
      }}
    />
  );
}
