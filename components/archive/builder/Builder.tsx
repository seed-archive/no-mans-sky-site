"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { FormattedMessage } from "react-intl";
import { useSnackbar } from "notistack";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { useAuth } from "@seed-archive/ui/auth";

import { ColourTiles } from "@/components/archive/builder/ColourTiles";
import { PartTiles } from "@/components/archive/builder/PartTiles";
import { usePartText } from "@/components/archive/builder/partText";
import { Ship } from "@/components/archive/builder/Ship";
import { SignIn } from "@/components/archive/builder/SignIn";
import { INK, SURFACE } from "@/components/archive/builder/style";
import { NO_PAINT, type Paint } from "@/lib/archive/builder/paint";
import {
  chipNames,
  optionOf,
  type PartChoice,
} from "@/lib/archive/builder/parts";
import type { ShipModule } from "@/lib/archive/builder/ship";
import {
  choiceOf,
  pick,
  treeCore,
  type Assignment,
  type Parts,
} from "@/lib/archive/builder/tree";
import { getBrowserSupabase } from "@/lib/db/supabase.browser";

// The parts of a ship, written by the No Man's Sky generator into its folder.
async function partsOf(folder: string): Promise<Parts> {
  const response = await fetch(`${folder}/parts.json`);
  if (!response.ok) {
    throw new Error(`parts.json: ${response.status}`);
  }
  return response.json();
}

// Postgres's code for a unique violation: the same player asking the same form
// again, which counts once (`search_requests_one_form`).
const UNIQUE_VIOLATION = "23505";

// A ship builder. Its state is the game's own: one part per list of the ship's
// tree, as a seed fills them (lib/archive/builder/tree.ts); the chips, the open
// group's tiles, and the picture are all read off the walk of that state. Its
// button asks for a search the site does not do yet (the owner, 2026-11-06): it
// asks to sign in first, then stores the walk's options with the player in
// `search_requests` and says the search is not built yet, to learn how many
// different people want it.
export function Builder(props: { ship: ShipModule }) {
  const { ship } = props;
  const { paint: colours } = ship;
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  // The ship's parts, read from the server through TanStack Query (the `react`
  // rule, Server data).
  const partsQuery = useQuery({
    queryKey: ["ship-parts", ship.folder],
    queryFn: () => partsOf(ship.folder),
    staleTime: Infinity,
    retry: false,
  });
  const parts = partsQuery.data ?? null;
  const [picks, setPicks] = useState<Assignment | null>(null);
  const [paint, setPaint] = useState<Paint>(NO_PAINT);
  const [active, setActive] = useState(ship.groups[0].id);
  const [signIn, setSignIn] = useState(false);
  // The search request, stored with the player (`search_requests`); asking the
  // same form again counts once.
  const request = useMutation({
    mutationFn: async (form: { choice: PartChoice; paint: Paint }) => {
      const supabase = getBrowserSupabase();
      const result = user
        ? await supabase?.from("search_requests").insert({
            user_id: user.id,
            kind: ship.kind,
            choice: form.choice,
            paint: form.paint,
          })
        : undefined;
      if (!result || (result.error && result.error.code !== UNIQUE_VIOLATION)) {
        throw new Error("search request");
      }
    },
    onError: () => {
      enqueueSnackbar(<FormattedMessage id="archive.unavailable" />, {
        variant: "error",
      });
    },
  });
  // A load that failed (the parts, a picture) puts a notice with a reload in place
  // of the builder; a reload asks the parts again and mounts the picture again,
  // whose failed queries then ask again.
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const fail = useCallback(() => setFailed(true), []);

  const core = useMemo(
    () => (parts ? treeCore(parts, ship.groups, ship.ids) : null),
    [parts, ship.groups, ship.ids],
  );
  // The walk's state: the picks made here, from the start the core gives.
  const assignment =
    picks && core && picks.length === core.lists.length
      ? picks
      : (core?.start ?? null);
  const choice = useMemo(
    () => (core && assignment ? choiceOf(core, assignment) : {}),
    [core, assignment],
  );
  const fits = useMemo(
    () => ship.groups.filter((row) => choice[row.id] !== undefined),
    [ship.groups, choice],
  );
  const partText = usePartText();
  const names = useMemo(
    () => chipNames(ship.groups, fits, partText),
    [ship, fits, partText],
  );
  const painted = useMemo(
    () => colours?.paintedOf(paint) ?? null,
    [colours, paint],
  );
  const picked = ship.groups.find((row) => row.id === active) ?? ship.groups[0];
  // A group the walk no longer reaches hands over to the one of its title that it
  // does.
  const group = fits.includes(picked)
    ? picked
    : (fits.find((row) => row.title === picked.title) ?? fits[0]);

  if (failed || partsQuery.isError) {
    return (
      <Card variant="outlined" sx={{ p: 2, bgcolor: SURFACE, color: INK }}>
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setFailed(false);
                setAttempt((count) => count + 1);
                void partsQuery.refetch();
              }}
            >
              <FormattedMessage id="archive.builderReload" />
            </Button>
          }
        >
          <FormattedMessage id="archive.builderFailed" />
        </Alert>
      </Card>
    );
  }

  return (
    <Card variant="outlined" sx={{ p: 2, bgcolor: SURFACE, color: INK }}>
      <Stack
        component="form"
        noValidate
        spacing={2}
        onSubmit={(event: React.FormEvent) => {
          event.preventDefault();
          if (!user) {
            setSignIn(true);
            return;
          }
          request.mutate({ choice, paint });
        }}
      >
        <Box sx={{ minHeight: 200 }}>
          {parts && core && assignment && group ? (
            <Ship
              key={attempt}
              ship={ship}
              parts={parts}
              core={core}
              assignment={assignment}
              active={group.id}
              painted={painted}
              onSelect={setActive}
              onFail={fail}
            />
          ) : null}
        </Box>
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
          {fits.map((row) => (
            <Chip
              key={row.id}
              label={names.get(row.id)}
              clickable
              color={row.id === group?.id ? "primary" : "default"}
              variant={
                optionOf(row, choice[row.id])?.empty ? "outlined" : "filled"
              }
              onClick={() => setActive(row.id)}
            />
          ))}
        </Stack>
        {group ? (
          <PartTiles
            key={attempt}
            ship={ship}
            parts={parts}
            core={core}
            // The tiles read the ship's start, never the picks: a preview is one
            // fixed picture, not a live one that follows the neighbours (the
            // owner, 2026-11-08).
            assignment={core?.start ?? null}
            group={group}
            value={choice[group.id]}
            title={names.get(group.id) ?? partText(group.title)}
            onFail={fail}
            onChange={(option) => {
              if (core && assignment) {
                setPicks(pick(core, assignment, group, option));
              }
            }}
          />
        ) : null}
        {colours ? (
          <ColourTiles paint={colours} value={paint} onChange={setPaint} />
        ) : null}
        <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            disabled={request.isPending || request.isSuccess}
          >
            <FormattedMessage id="archive.finderSearch" />
          </Button>
        </Stack>
        {signIn && !user ? <SignIn /> : null}
        {request.isSuccess ? (
          <Alert severity="info">
            <FormattedMessage id="archive.searchRequestSoon" />
          </Alert>
        ) : null}
      </Stack>
    </Card>
  );
}
