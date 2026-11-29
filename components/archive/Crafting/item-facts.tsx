import type { FC } from "react";
import { FormattedMessage } from "react-intl";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { STORED } from "@/lib/crafting";

export interface IItemFactsProps {
  item: string;
}

// What the game says of an item, in its card between its recipes and what it
// goes into: its kind, its description, what it sells for, and a dish's bonus.
export const ItemFacts: FC<IItemFactsProps> = ({ item }) => {
  const stored = STORED[item];
  return stored ? (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        {stored.subtitle}
      </Typography>
      <Typography variant="body2">{stored.description}</Typography>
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
