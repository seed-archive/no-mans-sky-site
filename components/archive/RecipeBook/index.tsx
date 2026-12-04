"use client";

import { Suspense, useEffect, useMemo, useState, type FC } from "react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch, type Control } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Card from "@mui/material/Card";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { RecipeTree } from "@seed-archive/ui/crafting";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { Article } from "@/components/archive/Article";
import { Crafting } from "@/components/archive/Crafting";
import {
  BENCH_LABELS,
  BENCH_SLOTS,
  addressOf,
  benchOf,
  benchesOf,
  cardFor,
  emptyAt,
  filterFor,
  itemOf,
  madeAt,
  matches,
  waysOf,
  type Bench,
  type Filter,
  type Item,
  type Way,
} from "@/lib/archive/recipe-book";
import {
  ITEM_SHEET,
  SLOTS,
  type Part,
  type RecipeRow,
  type RecipeTexts,
  type Station,
} from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// How many recipes a card lists under each head before it says how many more.
const CARD_ROWS = 12;
// The smallest refiner that takes a count of ingredients, for the line under the
// slots: the Portable takes one, the Medium two, the Large three (the owner,
// 2026-11-08).
const REFINERS = ["", "recipes.portable", "recipes.medium", "recipes.large"];

// A page's recipes, its benches in the dropdown's order, and its items in the
// page's language.
type Book = {
  ways: Way[];
  benches: Bench[];
  item: (id: string) => Item;
  texts: RecipeTexts;
};

// An item's picture; a count above 1 stands on its badge (the portal's
// docs/crafting.md, The recipe tool).
const Tile: FC<{ tile: number | null; amount?: number }> = ({
  tile,
  amount = 1,
}) => (
  <SlotTile
    tile={tile}
    sprite={ITEM_SHEET}
    basePath={BASE_PATH}
    amount={amount > 1 ? String(amount) : undefined}
  />
);

// An item of a recipe: its picture with its count, and its name, opening its
// card.
const PartButton: FC<{
  part: Part;
  book: Book;
  onOpen: (id: string) => void;
}> = ({ part, book, onOpen }) => {
  const [id, amount] = part;
  const item = book.item(id);
  return (
    <ButtonBase
      onClick={() => onOpen(id)}
      sx={{
        borderRadius: 1,
        px: 0.5,
        py: 0.25,
        justifyContent: "flex-start",
        textAlign: "left",
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Tile tile={item.tile} amount={amount} />
        <Typography variant="body2">{item.name}</Typography>
      </Stack>
    </ButtonBase>
  );
};

// The expedition a craft's blueprint comes from, a grey line under its name.
const ExpeditionNote: FC<{ expedition: number | null }> = ({ expedition }) =>
  expedition === null ? null : (
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ display: "block", pl: 0.5 }}
    >
      <FormattedMessage
        id="recipes.expedition"
        values={{ number: expedition }}
      />
    </Typography>
  );

// Seconds in a minute, for a batch of a minute or more.
const MINUTE = 60;

// How long one batch takes at a refiner or the Nutrient Processor, a grey line
// under the result; a craft by hand (0) takes none.
const TimeNote: FC<{ seconds: number }> = ({ seconds }) =>
  seconds > 0 ? (
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ display: "block", pl: 0.5 }}
    >
      {seconds < MINUTE ? (
        <FormattedMessage id="recipes.seconds" values={{ seconds }} />
      ) : (
        <FormattedMessage
          id="recipes.minutes"
          values={{ minutes: Math.round((seconds / MINUTE) * 10) / 10 }}
        />
      )}
    </Typography>
  ) : null;

// Recipes as a table: the result first, its ingredients under one another, every
// cell at the top of its row (the portal's docs/crafting.md, The recipe tool).
// The page's list and an item's card both draw it, so their columns line up the
// same way. `hidden` rows stay in the HTML, out of view.
const RecipeRows: FC<{
  rows: RecipeRow[];
  book: Book;
  onOpen: (id: string) => void;
  hidden?: boolean[];
}> = ({ rows, book, onOpen, hidden }) => (
  <TableContainer component={Card} variant="outlined">
    <Table size="small" sx={{ tableLayout: "fixed" }}>
      <TableHead>
        <TableRow>
          <TableCell>
            <FormattedMessage id="recipes.result" />
          </TableCell>
          <TableCell>
            <FormattedMessage id="recipes.ingredients" />
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow
            key={index}
            sx={{
              verticalAlign: "top",
              display: hidden?.[index] ? "none" : undefined,
            }}
          >
            <TableCell>
              <PartButton part={[row[0], row[1]]} book={book} onOpen={onOpen} />
              <TimeNote seconds={row[3]} />
              <ExpeditionNote expedition={row[4]} />
            </TableCell>
            <TableCell>
              <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                {row[2].map((part, at) => (
                  <PartButton
                    key={at}
                    part={part}
                    book={book}
                    onOpen={onOpen}
                  />
                ))}
              </Stack>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

const ItemField: FC<{
  name: `slots.${number}` | "result";
  label: string;
  options: string[];
  book: Book;
  control: Control<Filter>;
  disabled?: boolean;
}> = ({ name, label, options, book, control, disabled }) => (
  <Controller
    name={name}
    control={control}
    render={({ field }) => (
      <Autocomplete
        disabled={disabled}
        options={options}
        value={field.value ?? null}
        onChange={(_, value) => field.onChange(value)}
        getOptionLabel={(id) => book.item(id).name}
        renderOption={({ key, ...rest }, id) => (
          <Box component="li" key={key} {...rest}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Tile tile={book.item(id).tile} />
              <span>{book.item(id).name}</span>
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

const ItemCard: FC<{
  id: string;
  book: Book;
  bench: Bench;
  onOpen: (id: string) => void;
  onClose: () => void;
  onFilter: (filter: Filter) => void;
}> = ({ id, book, bench, onOpen, onClose, onFilter }) => {
  const item = book.item(id);
  const made = book.ways.filter(({ row }) => row[0] === id);
  const used = book.ways.filter(({ row }) =>
    row[2].some((part) => part[0] === id),
  );
  const list = (ways: Way[]) => (
    <Stack spacing={0.5}>
      <RecipeRows
        rows={ways.slice(0, CARD_ROWS).map((way) => way.row)}
        book={book}
        onOpen={onOpen}
      />
      {ways.length > CARD_ROWS ? (
        <Typography variant="body2" color="text.secondary">
          <FormattedMessage
            id="recipes.more"
            values={{ count: ways.length - CARD_ROWS }}
          />
        </Typography>
      ) : null}
    </Stack>
  );
  // Recipes with the item: at the bench picked when it has some there, else at
  // the station of the first.
  const usedAt = used.some((way) => madeAt(way, bench))
    ? bench
    : benchOf(used[0]?.station ?? "crafting");
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" scroll="body">
      <DialogTitle>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <Tile tile={item.tile} />
          <Box>
            <Typography variant="h6" component="span">
              {item.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.subtitle}
            </Typography>
            <ExpeditionNote expedition={made[0]?.row[4] ?? null} />
          </Box>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {item.description ? (
            <Typography variant="body2">{item.description}</Typography>
          ) : null}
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
          {made.length ? (
            <Box>
              <Crafting texts={book.texts} onOpen={onOpen}>
                <RecipeTree
                  item={id}
                  title={
                    <Typography variant="subtitle2">
                      <FormattedMessage id="recipes.assembly" />
                    </Typography>
                  }
                />
              </Crafting>
              <Typography variant="subtitle2" gutterBottom>
                <FormattedMessage id="recipes.madeFrom" />
              </Typography>
              {list(made)}
              <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
                <Button
                  size="small"
                  onClick={() =>
                    onFilter(filterFor(book.ways, book.benches, null, id))
                  }
                >
                  <FormattedMessage id="recipes.showMade" />
                </Button>
              </Stack>
            </Box>
          ) : null}
          {used.length ? (
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                <FormattedMessage id="recipes.usedIn" />
              </Typography>
              {list(used)}
              <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
                <Button
                  size="small"
                  onClick={() =>
                    onFilter({ ...emptyAt(usedAt), slots: [id, null, null] })
                  }
                >
                  <FormattedMessage id="recipes.showUsed" />
                </Button>
              </Stack>
            </Box>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <FormattedMessage id="recipes.close" />
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const RecipeTable: FC<{
  book: Book;
  control: Control<Filter>;
  onOpen: (id: string) => void;
}> = ({ book, control, onOpen }) => {
  const filter = useWatch({ control }) as Filter;
  // Every recipe of every station stays in the HTML, so the page is whole for a
  // crawler; the filter only hides the rows it leaves out (the portal's
  // docs/crafting.md, The recipe tool).
  const hidden = useMemo(
    () => book.ways.map((way) => !matches(way, filter)),
    [book.ways, filter],
  );
  const count = hidden.filter((out) => !out).length;
  const rows = useMemo(() => book.ways.map((way) => way.row), [book.ways]);
  return (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        <FormattedMessage id="recipes.count" values={{ count }} />
      </Typography>
      <RecipeRows rows={rows} book={book} onOpen={onOpen} hidden={hidden} />
    </Stack>
  );
};

// The filter, the table, and the card: one component, so the form keeps its
// fields while a card opens and closes. `start` and `card`: what the address asks
// for (`?station=`, `?want=`, `?result=`).
const Finder: FC<{ book: Book; start: Filter; card: string | null }> = ({
  book,
  start,
  card,
}) => {
  const intl = useIntl();
  const { control, reset, setValue } = useForm<Filter>({
    defaultValues: start,
  });
  const [open, setOpen] = useState<string | null>(card);
  const bench = useWatch({ control, name: "bench" });
  const slots = useWatch({ control, name: "slots" });
  const result = useWatch({ control, name: "result" });
  const expeditions = useWatch({ control, name: "expeditions" });
  const filled = slots.filter(Boolean).length;
  // The bench's recipes, whatever is picked: the two dropdowns list their items.
  const here = useMemo(
    () => book.ways.filter((way) => madeAt(way, bench)),
    [book.ways, bench],
  );
  const expeditionCount = here.filter((way) => way.row[4] !== null).length;
  const byName = (a: string, b: string) =>
    book.item(a).name.localeCompare(book.item(b).name);
  const ingredients = [
    ...new Set(here.flatMap(({ row }) => row[2].map((part) => part[0]))),
  ].sort(byName);
  const results = [...new Set(here.map(({ row }) => row[0]))].sort(byName);
  // The address follows each choice, replaced, so Back leaves the page.
  useEffect(() => {
    window.history.replaceState(
      null,
      "",
      addressOf({ ...emptyAt(bench), result }),
    );
  }, [bench, result]);
  return (
    <>
      <Stack spacing={2}>
        <Stack
          direction="row"
          spacing={2}
          useFlexGap
          sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
          {book.benches.length > 1 ? (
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
                  {book.benches.map((one) => (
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
            book={book}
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
              book={book}
              control={control}
              disabled={at >= BENCH_SLOTS[bench]}
            />
          ))}
        </Stack>
        {here[0]?.station === "refiner" && filled > 0 ? (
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
        <RecipeTable book={book} control={control} onOpen={setOpen} />
      </Stack>
      {open ? (
        <ItemCard
          id={open}
          book={book}
          bench={bench}
          onOpen={setOpen}
          onClose={() => setOpen(null)}
          onFilter={(filter) => {
            // A card's own recipes stay in view, an expedition's too.
            reset({ ...filter, expeditions: true });
            setOpen(null);
          }}
        />
      ) : null}
    </>
  );
};

// The finder with what the address asks for. The address is read in the browser
// only, so the page stays static: the server draws the finder without it, and the
// browser draws it again from the address.
const AskedFinder: FC<{ book: Book }> = ({ book }) => {
  const query = useSearchParams();
  return (
    <Finder
      book={book}
      start={filterFor(
        book.ways,
        book.benches,
        query.get("station"),
        query.get("want"),
      )}
      card={cardFor(book.ways, query.get("result")?.toUpperCase() ?? null)}
    />
  );
};

export interface IRecipeBookProps {
  html: string;
  // The stations whose recipes the page lists, in the dropdown's order.
  stations: Station[];
  // The items' texts in the page's language (`recipeTexts`).
  texts: RecipeTexts;
}

export const RecipeBook: FC<IRecipeBookProps> = ({ html, stations, texts }) => {
  const book = useMemo<Book>(
    () => ({
      ways: waysOf(stations),
      benches: benchesOf(stations),
      item: (id) => itemOf(id, texts),
      texts,
    }),
    [stations, texts],
  );
  const empty = emptyAt(book.benches[0]);
  return (
    <Article
      html={html}
      widgets={{
        book: () => (
          <Suspense fallback={<Finder book={book} start={empty} card={null} />}>
            <AskedFinder book={book} />
          </Suspense>
        ),
      }}
    />
  );
};
