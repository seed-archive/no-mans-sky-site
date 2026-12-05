// A server component: a guide's or a quest's tables are drawn here, on the
// server, and only the parts that need the browser (a chart's switch, a recipe
// tree's cards) are client components.
import type { ReactNode } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { ChartBlock } from "@seed-archive/ui/chart";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import {
  Article,
  CellMark,
  DataTable,
  GalaxyLink,
} from "@/components/archive/Article";
import { SentinelMeme } from "@/components/archive/SentinelMeme";
import { LazyDishList } from "@/components/archive/DishList/lazy";
import { LazyLoopList } from "@/components/archive/LoopList/lazy";
import {
  DreadnoughtCannons,
  DreadnoughtEngines,
  DreadnoughtRender,
  DreadnoughtShields,
  SentinelRender,
  SentinelShields,
} from "@/components/archive/ShipRender";
import type { StatTable } from "@/lib/archive/statistics";
import type { ItemPart } from "@/lib/archive/statistics-format";
import type { ChartSpec } from "@/lib/archive/chart-spec";
import { BASE_PATH } from "@/lib/site";

// A module's picture from the game, then its name: one tile of the page's
// sprite, framed as an inventory slot.
function iconCell(
  cell: string,
  tile: number | null | undefined,
  sprite: { src: string; columns: number },
) {
  return (
    <Stack
      key="icon"
      direction="row"
      spacing={1.5}
      sx={{ alignItems: "center", minHeight: 52 }}
    >
      <SlotTile tile={tile} sprite={sprite} basePath={BASE_PATH} />
      <Typography variant="body2">{cell}</Typography>
    </Stack>
  );
}

// Items of one cell, one under another, each on its slot with its count, as the
// recipe pages draw them.
function itemsCell(
  key: number,
  parts: ItemPart[],
  sprite: { src: string; columns: number },
) {
  return (
    <Stack key={key} spacing={0.5}>
      {parts.map(([name, amount, tile], at) => (
        <Stack
          key={at}
          direction="row"
          spacing={1.5}
          sx={{ alignItems: "center" }}
        >
          <SlotTile tile={tile} sprite={sprite} basePath={BASE_PATH} />
          <Typography variant="body2">
            {amount > 1 ? `${amount.toLocaleString("en")} × ` : ""}
            {name}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

function galaxyCell(cell: string) {
  const [name, ...rest] = cell.split(" ");
  return (
    <>
      <GalaxyLink name={name} /> {rest.join(" ")}
    </>
  );
}

function TableNote(props: { note: string }) {
  return (
    <Typography variant="caption" color="text.secondary">
      {props.note}
    </Typography>
  );
}

// `noted` false leaves the note to the caller: under a chart it stands below
// the Chart and Table switch, so both views show it.
function StatisticsTable(props: { table: StatTable; noted?: boolean }) {
  const { table, noted = true } = props;
  return (
    <Stack spacing={0.75}>
      <DataTable
        head={table.head}
        upright={table.upright}
        textColumns={table.text}
        rows={table.rows.map((row, index) => ({
          key: `${index}.${row[0]}`,
          cells: table.marks
            ? [
                <Stack
                  key="mark"
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: "center", minHeight: 52 }}
                >
                  <CellMark
                    cells={table.marks[index]}
                    accent={table.accents?.[index]}
                  />
                  {row[0] ? (
                    <Typography variant="body2">{row[0]}</Typography>
                  ) : null}
                </Stack>,
                ...row.slice(1),
              ]
            : table.items && table.sprite
              ? row.map((cell, at) => {
                  const parts = table.items?.[index]?.[at];
                  return parts && table.sprite
                    ? itemsCell(at, parts, table.sprite)
                    : cell;
                })
              : table.icons && table.sprite
                ? [
                    iconCell(row[0], table.icons[index], table.sprite),
                    ...row.slice(1),
                  ]
                : table.head[0] === "Galaxy"
                  ? [galaxyCell(row[0]), ...row.slice(1)]
                  : row,
        }))}
      />
      {noted && table.note ? <TableNote note={table.note} /> : null}
    </Stack>
  );
}

// Pictures a page's text may place besides its tables.
const PICTURES: Record<string, ReactNode> = {
  meme: <SentinelMeme />,
  dreadnoughtRender: <DreadnoughtRender />,
  dreadnoughtShields: <DreadnoughtShields />,
  dreadnoughtEngines: <DreadnoughtEngines />,
  dreadnoughtCannons: <DreadnoughtCannons />,
  sentinelRender: <SentinelRender />,
  sentinelShields: <SentinelShields />,
};

function widgetOf(table: StatTable, spec: ChartSpec | undefined) {
  if (table.dishes && table.texts) {
    return (
      <LazyDishList
        dishes={table.dishes}
        note={table.note}
        texts={table.texts}
      />
    );
  }
  if (table.trees && table.texts) {
    return (
      <LazyLoopList
        groups={table.trees}
        note={table.note}
        texts={table.texts}
      />
    );
  }
  return spec ? (
    <Stack spacing={0.75}>
      <ChartBlock spec={spec}>
        <StatisticsTable table={table} noted={false} />
      </ChartBlock>
      <TableNote note={table.note} />
    </Stack>
  ) : (
    <StatisticsTable table={table} />
  );
}

// The widgets a page's text may name: the pictures and its tables, drawn here.
function widgetsOf(
  tables: Record<string, StatTable>,
  charts: Record<string, ChartSpec>,
) {
  return {
    ...PICTURES,
    ...Object.fromEntries(
      Object.entries(tables).map(([name, table]) => [
        name,
        widgetOf(table, charts[name]),
      ]),
    ),
  };
}

export function TopicScreen(props: {
  html: string;
  tables: Record<string, StatTable>;
  charts: Record<string, ChartSpec>;
}) {
  return (
    <Article
      html={props.html}
      widgets={widgetsOf(props.tables, props.charts)}
    />
  );
}
