import type { FC } from "react";
import { FormattedMessage } from "react-intl";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { STORED, type RecipeTexts } from "@/lib/crafting";

export interface IItemFactsProps {
  item: string;
  texts: RecipeTexts;
}

// What the game says of an item, in its card between its recipes and what it
// goes into: its kind and its description in the page's language, what it
// sells for, and a dish's bonus.
export const ItemFacts: FC<IItemFactsProps> = ({ item, texts }) => {
  const stored = STORED[item];
  // An item the game gives no description (its fish) shows none.
  const description = texts.descriptions[item] ?? stored?.description;
  return stored ? (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        {texts.subtitles[item] ?? stored.subtitle}
      </Typography>
      {description ? (
        <Typography variant="body2">{description}</Typography>
      ) : null}
      <Typography variant="body2">
        <FormattedMessage
          id="recipes.value"
          values={{ value: stored.value.toLocaleString("en") }}
        />
      </Typography>
      {stored.food ? (
        <Typography variant="body2">
          <FormattedMessage
            id="recipes.food"
            values={{
              stat: stored.food.stat,
              bonus: stored.food.bonus,
              minutes: Math.round(stored.food.seconds / 60),
            }}
          />
        </Typography>
      ) : null}
    </Stack>
  ) : null;
};
