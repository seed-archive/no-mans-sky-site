"use client";

import { Suspense, useMemo, useState, type FC } from "react";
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
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { Article } from "@/components/archive/Article";
import { RecipeTreeSwitch } from "@/components/archive/RecipeTreeSwitch";
import {
  EMPTY,
  cardFor,
  filterFor,
  itemOf,
  matches,
  type Filter,
  type Item,
} from "@/lib/archive/recipe-book";
import { recipeTrees } from "@/lib/archive/recipe-tree";
import {
  ITEM_SHEET,
  SLOTS,
  stationRows,
  type Part,
  type RecipeRow,
  type RecipeTexts,
  type Station,
} from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// How many recipes a card lists under each head before it says how many more.
const CARD_ROWS = 12;
// The refiner a recipe needs, by its count of ingredients: the Portable takes one,
// the Medium two, the Large three (the owner, 2026-11-08).
const REFINERS = ["", "recipes.portable", "recipes.medium", "recipes.large"];

// One station's page: its recipes and its items in the page's language.
type Book = {
  station: Station;
  rows: RecipeRow[];
  item: (id: string) => Item;
  texts: RecipeTexts;
};

const Tile: FC<{ tile: number | null }> = ({ tile }) => (
  <SlotTile tile={tile} sprite={ITEM_SHEET} basePath={BASE_PATH} />
);

// An item of a recipe: its picture, name, and count, opening its card.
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
        <Tile tile={item.tile} />
        <Typography variant="body2">
          {amount > 1 ? `${amount} × ` : ""}
          {item.name}
        </Typography>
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

// Recipes as a table: the result first, its ingredients under one another.
// The page's list and an item's card both draw it, so their columns line up the
// same way.
const RecipeRows: FC<{
  rows: RecipeRow[];
  book: Book;
  onOpen: (id: string) => void;
}> = ({ rows, book, onOpen }) => (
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
          <TableRow key={index} sx={{ verticalAlign: "top" }}>
            <TableCell>
              <PartButton part={[row[0], row[1]]} book={book} onOpen={onOpen} />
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
  onOpen: (id: string) => void;
  onClose: () => void;
  onFilter: (filter: Filter) => void;
}> = ({ id, book, onOpen, onClose, onFilter }) => {
  const item = book.item(id);
  const made = book.rows.filter((row) => row[0] === id);
  const used = book.rows.filter((row) => row[2].some((part) => part[0] === id));
  const list = (rows: RecipeRow[]) => (
    <Stack spacing={0.5}>
      <RecipeRows rows={rows.slice(0, CARD_ROWS)} book={book} onOpen={onOpen} />
      {rows.length > CARD_ROWS ? (
        <Typography variant="body2" color="text.secondary">
          <FormattedMessage
            id="recipes.more"
            values={{ count: rows.length - CARD_ROWS }}
          />
        </Typography>
      ) : null}
    </Stack>
  );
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
            <ExpeditionNote expedition={made[0]?.[4] ?? null} />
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
              <RecipeTreeSwitch
                title={
                  <Typography variant="subtitle2">
                    <FormattedMessage id="recipes.assembly" />
                  </Typography>
                }
                {...recipeTrees(made[0], book.texts.names)}
              />
              <Typography variant="subtitle2" gutterBottom>
                <FormattedMessage id="recipes.madeFrom" />
              </Typography>
              {list(made)}
              <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
                <Button
                  size="small"
                  onClick={() => onFilter({ ...EMPTY, result: id })}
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
                    onFilter({ ...EMPTY, slots: [id, null, null] })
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
  const shown = useMemo(
    () => book.rows.filter((row) => matches(row, filter)),
    [book.rows, filter],
  );
  return (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        <FormattedMessage id="recipes.count" values={{ count: shown.length }} />
      </Typography>
      <RecipeRows rows={shown} book={book} onOpen={onOpen} />
    </Stack>
  );
};

// The filter, the table, and the card: one component, so the form keeps its
// fields while a card opens and closes. `start` and `card`: what the address asks
// for (`?want=`, `?result=`).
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
  const refiner = book.station === "refiner";
  const expeditionCount = book.rows.filter((row) => row[4] !== null).length;
  const size = useWatch({ control, name: "size" });
  const slots = useWatch({ control, name: "slots" });
  const filled = slots.filter(Boolean).length;
  const ingredients = useMemo(() => {
    const byName = (a: string, b: string) =>
      book.item(a).name.localeCompare(book.item(b).name);
    return [
      ...new Set(book.rows.flatMap((row) => row[2].map((part) => part[0]))),
    ].sort(byName);
  }, [book]);
  const results = useMemo(() => {
    const byName = (a: string, b: string) =>
      book.item(a).name.localeCompare(book.item(b).name);
    return [...new Set(book.rows.map((row) => row[0]))].sort(byName);
  }, [book]);
  return (
    <>
      <Stack spacing={2}>
        {refiner ? (
          <Controller
            name="size"
            control={control}
            render={({ field }) => (
              <ToggleButtonGroup
                exclusive
                size="small"
                value={field.value}
                onChange={(_, value: number | null) => {
                  if (value === null) {
                    return;
                  }
                  field.onChange(value);
                  // A smaller refiner has no room for the slots past its size.
                  for (let at = value; at < SLOTS; at += 1) {
                    setValue(`slots.${at}`, null);
                  }
                }}
              >
                {[1, 2, 3].map((count) => (
                  <ToggleButton key={count} value={count}>
                    <FormattedMessage id={REFINERS[count]} />
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            )}
          />
        ) : null}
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
              disabled={at >= size}
            />
          ))}
        </Stack>
        {refiner && filled > 0 ? (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage
              id="recipes.needs"
              values={{
                refiner: intl.formatMessage({ id: REFINERS[filled] }),
              }}
            />
          </Typography>
        ) : null}
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
          <ItemField
            name="result"
            label={intl.formatMessage({ id: "recipes.wanted" })}
            options={results}
            book={book}
            control={control}
          />
          <Button onClick={() => reset(EMPTY)}>
            <FormattedMessage id="recipes.clear" />
          </Button>
        </Stack>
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
          onOpen={setOpen}
          onClose={() => setOpen(null)}
          onFilter={(filter) => {
            // A card's own recipes stay in view, an expedition's too.
            reset({ ...filter, expeditions: expeditionCount > 0 });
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
      start={filterFor(book.rows, query.get("want"))}
      card={cardFor(book.rows, query.get("result"))}
    />
  );
};

export interface IRecipeBookProps {
  html: string;
  station: Station;
  // The items' texts in the page's language (`recipeTexts`).
  texts: RecipeTexts;
}

export const RecipeBook: FC<IRecipeBookProps> = ({ html, station, texts }) => {
  const book = useMemo<Book>(
    () => ({
      station,
      rows: stationRows(station),
      item: (id) => itemOf(id, texts),
      texts,
    }),
    [station, texts],
  );
  return (
    <Article
      html={html}
      widgets={{
        book: () => (
          <Suspense fallback={<Finder book={book} start={EMPTY} card={null} />}>
            <AskedFinder book={book} />
          </Suspense>
        ),
      }}
    />
  );
};
