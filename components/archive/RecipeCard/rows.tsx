import type { FC } from "react";
import { FormattedMessage } from "react-intl";
import ButtonBase from "@mui/material/ButtonBase";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { Item, Option, Recipe } from "@seed-archive/ui/crafting";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { expeditionOf, ITEM_SHEET } from "@/lib/archive/recipe-book";
import { BASE_PATH } from "@/lib/site";

// Seconds in a minute, for a batch of a minute or more.
const MINUTE = 60;

// An item's picture; a count above 1 stands on its badge (the portal's
// docs/crafting.md, The recipe tool).
export const Tile: FC<{ item: Item | undefined; amount?: number }> = ({
  item,
  amount = 1,
}) => (
  <SlotTile
    tile={item?.icon?.tile ?? null}
    sprite={ITEM_SHEET}
    basePath={BASE_PATH}
    amount={amount > 1 ? String(amount) : undefined}
  />
);

// An item of a recipe: its picture with its count, and its name, opening its
// card.
const PartButton: FC<{
  part: Option;
  items: Record<string, Item>;
  onOpen: (id: string) => void;
}> = ({ part, items, onOpen }) => {
  const item = items[part.item];
  return (
    <ButtonBase
      onClick={() => onOpen(part.item)}
      sx={{
        borderRadius: 1,
        px: 0.5,
        py: 0.25,
        justifyContent: "flex-start",
        textAlign: "left",
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Tile item={item} amount={part.n ?? 1} />
        <Typography variant="body2">{item?.name ?? part.item}</Typography>
      </Stack>
    </ButtonBase>
  );
};

// The expedition a craft's blueprint comes from, a grey line under its name.
export const ExpeditionNote: FC<{ expedition: number | null }> = ({
  expedition,
}) =>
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

// How long one batch takes at a refiner or the Nutrient Processor, a grey line
// under the result; a craft by hand takes none.
const TimeNote: FC<{ seconds: number | undefined }> = ({ seconds }) =>
  seconds ? (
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
export const RecipeRows: FC<{
  recipes: Recipe[];
  items: Record<string, Item>;
  onOpen: (id: string) => void;
  hidden?: boolean[];
}> = ({ recipes, items, onOpen, hidden }) => (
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
        {recipes.map((recipe, index) => (
          <TableRow
            key={index}
            sx={{
              verticalAlign: "top",
              display: hidden?.[index] ? "none" : undefined,
            }}
          >
            <TableCell>
              <PartButton part={recipe.out[0]} items={items} onOpen={onOpen} />
              <TimeNote seconds={recipe.seconds} />
              <ExpeditionNote expedition={expeditionOf(recipe)} />
            </TableCell>
            <TableCell>
              <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                {recipe.in.map((part, at) => (
                  <PartButton
                    key={at}
                    part={part.any[0]}
                    items={items}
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
