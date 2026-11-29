import { useState, type FC } from "react";
import { FormattedMessage } from "react-intl";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Collapse from "@mui/material/Collapse";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { TreeDrawing } from "@seed-archive/ui/crafting";

import { sharedLoop, type LoopGroup, type LoopVariant } from "./loop";

const Gain: FC<{ variant: LoopVariant }> = ({ variant }) => (
  <Box sx={{ color: "text.secondary" }}>
    <Typography variant="body2">
      <FormattedMessage
        id="recipes.gain"
        values={{
          value: variant.value.toLocaleString("en"),
          start: variant.start.toLocaleString("en"),
          minutes: variant.minutes.toLocaleString("en"),
          hour: variant.hour.toLocaleString("en"),
        }}
      />
    </Typography>
  </Box>
);

export interface ILoopCardProps {
  group: LoopGroup;
}

// One circle of refiner recipes, titled by what it makes: its best variant
// drawn, the others behind a button at the bottom right, each with its own tree
// and gain.
export const LoopCard: FC<ILoopCardProps> = ({ group }) => {
  const [open, setOpen] = useState(false);
  const [best, ...others] = group.variants;
  return (
    <Card variant="outlined" sx={{ p: 2 }}>
      <Typography variant="h6" component="h3">
        {best.tree.item[0]}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {group.path}
      </Typography>
      <Gain variant={best} />
      <TreeDrawing node={sharedLoop(best.tree)} />
      {others.length ? (
        <>
          <Collapse in={open} unmountOnExit>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {others.map((variant, at) => (
                <Box key={at}>
                  <Gain variant={variant} />
                  <TreeDrawing node={sharedLoop(variant.tree)} />
                </Box>
              ))}
            </Stack>
          </Collapse>
          <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
            <Button size="small" onClick={() => setOpen(!open)}>
              <FormattedMessage
                id={open ? "recipes.hideVariants" : "recipes.showVariants"}
                values={{ count: others.length }}
              />
            </Button>
          </Stack>
        </>
      ) : null}
    </Card>
  );
};
