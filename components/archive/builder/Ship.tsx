import { useEffect, useMemo, useRef, useState } from "react";
import Box from "@mui/material/Box";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useIntl } from "react-intl";

import {
  buildStage,
  drawShip,
  paintTexture,
} from "@/components/archive/builder/stage";
import type { Painted } from "@/lib/archive/builder/paint";
import type { ShipModule } from "@/lib/archive/builder/ship";
import {
  NOT_A_GROUP,
  branchOf,
  layersOf,
  type Assignment,
  type Parts,
  type TreeCore,
} from "@/lib/archive/builder/tree";

// The ship of the walk; a click on a part opens its group.
export function Ship(props: {
  ship: ShipModule;
  parts: Parts;
  core: TreeCore;
  assignment: Assignment;
  active: string;
  painted: Painted | null;
  onSelect: (group: string) => void;
  // A part or paint picture that failed to load.
  onFail: () => void;
}) {
  const { ship, parts, core, assignment, active, painted, onSelect, onFail } =
    props;
  const { folder } = ship;
  const intl = useIntl();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState(NOT_A_GROUP);
  // The ship's pictures, read from the server through TanStack Query (the
  // `react` rule, Server data); a new stage or paint keeps the last one shown
  // until it is made.
  const layers = useMemo(
    () => layersOf(ship, core, assignment),
    [ship, core, assignment],
  );
  const stageQuery = useQuery({
    queryKey: ["ship-stage", folder, layers],
    queryFn: () => buildStage(ship, parts, layers),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    retry: false,
  });
  const textureQuery = useQuery({
    queryKey: ["ship-paint", folder, painted],
    queryFn: () => paintTexture(folder, painted!),
    enabled: painted !== null,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    retry: false,
  });
  const toneQuery = useQuery({
    queryKey: ["ship-tone", folder],
    queryFn: () => paintTexture(folder, ship.paint!.tone),
    enabled: Boolean(ship.paint),
    staleTime: Infinity,
    retry: false,
  });
  const stage = stageQuery.data ?? null;
  const texture = textureQuery.data ?? null;
  const tone = toneQuery.data ?? null;
  const failed =
    stageQuery.isError || textureQuery.isError || toneQuery.isError;
  useEffect(() => {
    if (failed) {
      onFail();
    }
  }, [failed, onFail]);
  const activeIndex = core.groups.findIndex((row) => row.id === active);
  // The last paint stays until the next one is made.
  const shown = painted === null ? null : texture;
  // The open group lights up; where it draws nothing of its own on this ship, as
  // the Plated upper wings of a Pod, whose wings belong to the group under it,
  // the groups that hang on it light up instead.
  const lit = useMemo(() => {
    if (!stage || stage.group.includes(activeIndex)) {
      return new Set([activeIndex]);
    }
    return branchOf(core, core.groups[activeIndex]);
  }, [core, stage, activeIndex]);

  useEffect(() => {
    if (canvas.current && stage) {
      drawShip(canvas.current, stage, lit, hover, shown, tone, ship.bare);
    }
  }, [stage, lit, hover, shown, tone, ship.bare]);

  const groupAt = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!stage) {
      return NOT_A_GROUP;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.floor(
      ((event.clientX - box.left) / box.width) * stage.width,
    );
    const y = Math.floor(
      ((event.clientY - box.top) / box.height) * stage.height,
    );
    return stage.group[y * stage.width + x] ?? NOT_A_GROUP;
  };

  return (
    <Box
      component="canvas"
      ref={canvas}
      width={parts.width}
      height={parts.height}
      aria-label={intl.formatMessage({ id: ship.label })}
      onClick={(event: React.MouseEvent<HTMLCanvasElement>) => {
        const group = groupAt(event);
        if (group >= 0) {
          onSelect(core.groups[group].id);
        }
      }}
      onMouseMove={(event: React.MouseEvent<HTMLCanvasElement>) => {
        setHover(Math.max(groupAt(event), NOT_A_GROUP));
      }}
      onMouseLeave={() => setHover(NOT_A_GROUP)}
      sx={{
        display: "block",
        width: "100%",
        height: "auto",
        cursor: hover >= 0 ? "pointer" : "default",
      }}
    />
  );
}
