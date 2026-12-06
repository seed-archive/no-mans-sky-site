"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type FC } from "react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch, type Control } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  CraftingProvider,
  madeBy,
  usedIn,
  type Book,
  type Item,
} from "@seed-archive/ui/crafting";

import { Article } from "@/components/archive/Article";
import { RecipeCard, type OpenCard } from "@/components/archive/RecipeCard";
import { BASE_PATH } from "@/lib/site";
import {
  useCardSlice,
  useStationSlice,
} from "@/components/archive/RecipeCard/queries";
import { RecipeRows, Tile } from "@/components/archive/RecipeCard/rows";
import {
  BENCH_LABELS,
  BENCH_SLOTS,
  BENCH_STATIONS,
  RECIPE_PAGES,
  SLOTS,
  addressOf,
  benchNamed,
  emptyAt,
  expeditionOf,
  homeBench,
  matches,
  wantAt,
  type Bench,
  type Filter,
  type RecipePage,
} from "@/lib/archive/recipe-book";

// The smallest refiner that takes a count of ingredients, for the line under the
// slots: the Portable takes one, the Medium two, the Large three (the owner,
// 2026-11-08).
const REFINERS = ["", "recipes.portable", "recipes.medium", "recipes.large"];

// The benches whose line under the slots names a refiner.
const REFINER_STATIONS = new Set([
  "refiner-portable",
  "refiner-medium",
  "refiner-large",
]);

const ItemField: FC<{
  name: `slots.${number}` | "result";
  label: string;
  options: string[];
  items: Record<string, Item>;
  control: Control<Filter>;
  disabled?: boolean;
}> = ({ name, label, options, items, control, disabled }) => (
  <Controller
    name={name}
    control={control}
    render={({ field }) => (
      <Autocomplete
        disabled={disabled}
        options={options}
        value={field.value ?? null}
        onChange={(_, value) => field.onChange(value)}
        getOptionLabel={(id) => items[id]?.name ?? id}
        renderOption={({ key, ...rest }, id) => (
          <Box component="li" key={key} {...rest}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Tile item={items[id]} />
              <span>{items[id]?.name ?? id}</span>
            </Stack>
          </Box>
        )}
        renderInput={(params) => (
          <TextField {...params} label={label} size="small" />
        )}
        sx={{ flex: "1 1 200px", minWidth: 180 }}
      />
    )}
  />
);

const RecipeTable: FC<{
  slice: Book;
  control: Control<Filter>;
  onOpen: (id: string) => void;
}> = ({ slice, control, onOpen }) => {
  const filter = useWatch({ control }) as Filter;
  // Every recipe of the bench's slice stays in the HTML; the filter only hides
  // the rows it leaves out (the portal's docs/crafting.md, The recipe tool).
  const hidden = useMemo(
    () => slice.recipes.map((recipe) => !matches(recipe, filter)),
    [slice.recipes, filter],
  );
  const count = hidden.filter((out) => !out).length;
  return (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        <FormattedMessage id="recipes.count" values={{ count }} />
      </Typography>
      <RecipeRows
        recipes={slice.recipes}
        items={slice.items}
        onOpen={onOpen}
        hidden={hidden}
      />
    </Stack>
  );
};

// The page's first bench and its slice, drawn by the server.
type First = { bench: Bench; book: Book };

// The filter, the table, and the card: one component, so the form keeps its
// fields while a card opens and closes. `start`, `want` and `card`: what the
// address asks for (`?station=`, `?want=`, `?result=`).
const Finder: FC<{
  page: RecipePage;
  first: First;
  start: Filter;
  want: string | null;
  card: string | null;
}> = ({ page, first, start, want, card }) => {
  const intl = useIntl();
  const benches = RECIPE_PAGES[page];
  const { control, reset, setValue } = useForm<Filter>({
    defaultValues: start,
  });
  const bench = useWatch({ control, name: "bench" });
  const slots = useWatch({ control, name: "slots" });
  const result = useWatch({ control, name: "result" });
  const expeditions = useWatch({ control, name: "expeditions" });
  const station = useStationSlice(page, bench, first);
  const slice = station.data ?? first.book;
  // The address's card shows its id until its slice names it.
  const [open, setOpen] = useState<OpenCard | null>(
    card ? { id: card, item: slice.items[card] ?? { name: card } } : null,
  );
  const filled = slots.filter(Boolean).length;
  // An item wanted (by the address, or a card's button at another bench) is
  // picked once its bench's slice is here.
  const wanted = useRef(want);
  useEffect(() => {
    if (wanted.current && station.data && !station.isPlaceholderData) {
      reset(wantAt(station.data, bench, wanted.current));
      wanted.current = null;
    }
  }, [station.data, station.isPlaceholderData, bench, reset]);
  const expeditionCount = slice.recipes.filter(
    (recipe) => expeditionOf(recipe) !== null,
  ).length;
  const byName = (a: string, b: string) =>
    (slice.items[a]?.name ?? a).localeCompare(slice.items[b]?.name ?? b);
  const ingredients = [
    ...new Set(
      slice.recipes.flatMap((recipe) =>
        recipe.in.map((part) => part.any[0].item),
      ),
    ),
  ].sort(byName);
  const results = [
    ...new Set(slice.recipes.map((recipe) => recipe.out[0].item)),
  ].sort(byName);
  // The address follows each choice, replaced, so Back leaves the page.
  useEffect(() => {
    window.history.replaceState(
      null,
      "",
      addressOf({ ...emptyAt(bench), result }),
    );
  }, [bench, result]);
  return (
    <CraftingProvider book={slice} basePath={BASE_PATH}>
      <Stack spacing={2}>
        <Stack
          direction="row"
          spacing={2}
          useFlexGap
          sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
          {benches.length > 1 ? (
            <Controller
              name="bench"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  size="small"
                  label={intl.formatMessage({ id: "recipes.station" })}
                  value={field.value}
                  onChange={(event) => {
                    const next = event.target.value as Bench;
                    field.onChange(next);
                    // A new bench empties the item and the slots it has no
                    // room for.
                    setValue("result", null);
                    for (let at = BENCH_SLOTS[next]; at < SLOTS; at += 1) {
                      setValue(`slots.${at}`, null);
                    }
                  }}
                  sx={{ minWidth: 200 }}
                >
                  {benches.map((one) => (
                    <MenuItem key={one} value={one}>
                      <FormattedMessage id={BENCH_LABELS[one]} />
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          ) : null}
          <ItemField
            name="result"
            label={intl.formatMessage({ id: "recipes.wanted" })}
            options={results}
            items={slice.items}
            control={control}
          />
          <Button
            disabled={!filled && !result}
            onClick={() => reset({ ...emptyAt(bench), expeditions })}
          >
            <FormattedMessage id="recipes.clear" />
          </Button>
        </Stack>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
          {Array.from({ length: SLOTS }, (_, at) => (
            <ItemField
              key={at}
              name={`slots.${at}`}
              label={intl.formatMessage(
                { id: "recipes.slot" },
                { number: at + 1 },
              )}
              options={ingredients}
              items={slice.items}
              control={control}
              disabled={at >= BENCH_SLOTS[bench]}
            />
          ))}
        </Stack>
        {REFINER_STATIONS.has(BENCH_STATIONS[bench]) && filled > 0 ? (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage
              id="recipes.needs"
              values={{
                refiner: intl.formatMessage({ id: REFINERS[filled] }),
              }}
            />
          </Typography>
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
        <RecipeTable
          slice={slice}
          control={control}
          onOpen={(id) =>
            setOpen({ id, item: slice.items[id] ?? { name: id } })
          }
        />
      </Stack>
      {open ? (
        <RecipeCard
          card={open}
          onOpen={setOpen}
          onClose={() => setOpen(null)}
          actions={(card) => {
            const { id } = open;
            // The page's bench that makes the item the most ways, and the one
            // whose recipes take it: the bench picked when it has some there.
            const madeAt = homeBench(benches, madeBy(card, id));
            const users = usedIn(card, id);
            const usedAt = users.some((recipe) =>
              recipe.at.includes(BENCH_STATIONS[bench]),
            )
              ? bench
              : homeBench(benches, users);
            return {
              makers: madeAt ? (
                <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
                  <Button
                    size="small"
                    onClick={() => {
                      if (madeAt === bench && !station.isPlaceholderData) {
                        reset(wantAt(slice, bench, id));
                      } else {
                        wanted.current = id;
                        reset({ ...emptyAt(madeAt), expeditions: true });
                      }
                      setOpen(null);
                    }}
                  >
                    <FormattedMessage id="recipes.showMade" />
                  </Button>
                </Stack>
              ) : undefined,
              users: usedAt ? (
                <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
                  <Button
                    size="small"
                    onClick={() => {
                      // A card's own recipes stay in view, an expedition's too.
                      reset({
                        ...emptyAt(usedAt),
                        slots: [id, null, null],
                        expeditions: true,
                      });
                      setOpen(null);
                    }}
                  >
                    <FormattedMessage id="recipes.showUsed" />
                  </Button>
                </Stack>
              ) : undefined,
            };
          }}
        />
      ) : null}
    </CraftingProvider>
  );
};

// The finder with what the address asks for. The address is read in the browser
// only, so the page stays static: the server draws the first bench, and the
// browser goes to the address's own. A want with no bench takes the bench that
// makes it the most ways, from the item's card.
const AskedFinder: FC<{ page: RecipePage; first: First }> = ({
  page,
  first,
}) => {
  const query = useSearchParams();
  const benches = RECIPE_PAGES[page];
  const named = benchNamed(benches, query.get("station"));
  const want = query.get("want")?.toUpperCase() ?? null;
  const card = useCardSlice(want && !named ? want : null);
  const result = query.get("result")?.toUpperCase() ?? null;
  if (want && !named && !card.data && !card.isError) {
    return (
      <Finder
        page={page}
        first={first}
        start={emptyAt(first.bench)}
        want={null}
        card={null}
      />
    );
  }
  const home =
    named ??
    (card.data && want ? homeBench(benches, madeBy(card.data, want)) : null);
  const bench = home ?? first.bench;
  return (
    <Finder
      key={bench}
      page={page}
      first={first}
      start={emptyAt(bench)}
      want={want}
      card={result}
    />
  );
};

export interface IRecipeBookProps {
  html: string;
  page: RecipePage;
  // The page's first bench's slice, built on the server in the page's language.
  first: Book;
}

export const RecipeBook: FC<IRecipeBookProps> = ({ html, page, first }) => {
  const start = { bench: RECIPE_PAGES[page][0], book: first };
  return (
    <Article
      html={html}
      widgets={{
        book: (
          <Suspense
            fallback={
              <Finder
                page={page}
                first={start}
                start={emptyAt(start.bench)}
                want={null}
                card={null}
              />
            }
          >
            <AskedFinder page={page} first={start} />
          </Suspense>
        ),
      }}
    />
  );
};
