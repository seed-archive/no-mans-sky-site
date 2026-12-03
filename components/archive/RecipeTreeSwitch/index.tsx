"use client";

import { useEffect, useRef, useState, type FC, type ReactNode } from "react";
import { useIntl } from "react-intl";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { SLOT_TILE, SlotTile } from "@seed-archive/ui/slot-tile";

import type { TreeItem, TreeNode } from "@/lib/archive/recipe-tree";
import { ITEM_SHEET } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// The room a slot takes with its name over it: our own choice, a little wider
// than the slot so a name of two words fits on one line in a small font.
const NODE_WIDTH = SLOT_TILE + 44;
// The length of each stroke of the bracket lines.
const STEM = 12;

const LINE = "1px solid";

const Slot: FC<{ part: TreeItem }> = ({ part }) => {
  const [name, amount, tile] = part;
  return (
    <Stack spacing={0.5} sx={{ alignItems: "center", width: NODE_WIDTH }}>
      <Typography
        variant="caption"
        noWrap
        title={name}
        sx={{ maxWidth: NODE_WIDTH, lineHeight: 1.2 }}
      >
        {name}
      </Typography>
      <Box sx={{ position: "relative" }}>
        <SlotTile tile={tile} sprite={ITEM_SHEET} basePath={BASE_PATH} />
        {amount > 0 ? (
          <Typography
            variant="caption"
            sx={(theme) => ({
              position: "absolute",
              right: 4,
              bottom: 2,
              color: theme.palette.common.white,
              fontWeight: 600,
              textShadow: `0 0 3px ${theme.palette.common.black}, 0 0 2px ${theme.palette.common.black}`,
            })}
          >
            {amount.toLocaleString("en")}
          </Typography>
        ) : null}
      </Box>
    </Stack>
  );
};

const Node: FC<{ node: TreeNode }> = ({ node }) => (
  <Stack sx={{ alignItems: "center" }}>
    <Slot part={node.item} />
    {node.parts.length ? (
      <>
        <Box sx={{ height: STEM, borderLeft: LINE, borderColor: "divider" }} />
        <Stack direction="row">
          {node.parts.map((part, at) => (
            <Box
              key={at}
              sx={{
                position: "relative",
                pt: `${STEM}px`,
                px: 0.5,
                // The bracket: a stroke across to the next part, and one down.
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: at === 0 ? "50%" : 0,
                  right: at === node.parts.length - 1 ? "50%" : 0,
                  borderTop: node.parts.length > 1 ? LINE : "none",
                  borderColor: "divider",
                },
                "&::after": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  height: STEM,
                  borderLeft: LINE,
                  borderColor: "divider",
                },
              }}
            >
              <Node node={part} />
            </Box>
          ))}
        </Stack>
      </>
    ) : null}
  </Stack>
);

// A tree wider than its card scrolls inside it, opened at the middle so the item
// on top is in view.
const Tree: FC<{ tree: TreeNode }> = ({ tree }) => {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = frame.current;
    if (box) {
      box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
    }
  }, []);
  return (
    <Box ref={frame} sx={{ overflowX: "auto", py: 1 }}>
      <Box sx={{ width: "max-content", mx: "auto" }}>
        <Node node={tree} />
      </Box>
    </Box>
  );
};

type Depth = "short" | "full";

export interface IRecipeTreeSwitchProps {
  title: ReactNode;
  short: TreeNode;
  full: TreeNode;
}

// An item card's recipe as the game draws "Item Assembly Steps", with its switch
// beside its heading: Short, the last step alone; Full, every step down to what
// you gather.
export const RecipeTreeSwitch: FC<IRecipeTreeSwitchProps> = ({
  title,
  short,
  full,
}) => {
  const [depth, setDepth] = useState<Depth>("short");
  const intl = useIntl();
  const shortLabel = intl.formatMessage({ id: "recipes.short" });
  const fullLabel = intl.formatMessage({ id: "recipes.full" });
  return (
    <Stack spacing={0.5}>
      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: "flex-start", justifyContent: "space-between" }}
      >
        <Box sx={{ minWidth: 0 }}>{title}</Box>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={depth}
          aria-label={intl.formatMessage({ id: "recipes.depth" })}
          onChange={(_, next: Depth | null) => next && setDepth(next)}
          sx={{ flexShrink: 0 }}
        >
          <ToggleButton value="short" aria-label={shortLabel} sx={{ p: 0.5 }}>
            <Tooltip title={shortLabel}>
              <UnfoldLessIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="full" aria-label={fullLabel} sx={{ p: 0.5 }}>
            <Tooltip title={fullLabel}>
              <UnfoldMoreIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      <Tree key={depth} tree={depth === "full" ? full : short} />
    </Stack>
  );
};
