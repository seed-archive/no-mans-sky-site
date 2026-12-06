import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import type { PartGroup } from "../lib/archive/builder/parts";
import {
  choiceOf,
  pick,
  treeCore,
  type Assignment,
  type Parts,
  type TreeCore,
} from "../lib/archive/builder/tree";

// The builder core's proof over every ship: from the start, every option of every group the walk can reach is picked
// once, and the walk must then stand on that option (`pick` then `choiceOf` is the identity); every group must be
// reached in some state, and every list holds a part at the start.

const ROOT = path.resolve(__dirname, "..");

// The ships: the groups JSON and the published parts.json of each, as the ship modules in lib/archive hold them. The
// living ship leaves its Feelers group off the page (`living-ship-parts.ts`), so the check does too.
const SHIPS: { ship: string; folder: string; dropped: string | null }[] = [
  { ship: "interceptor", folder: "public/interceptor", dropped: null },
  {
    ship: "capital-freighter",
    folder: "public/freighter/capital",
    dropped: null,
  },
  {
    ship: "regular-freighter",
    folder: "public/freighter/regular",
    dropped: null,
  },
  { ship: "living-ship", folder: "public/living-ship", dropped: "TopAcc_A" },
  { ship: "living-frigate", folder: "public/living-frigate", dropped: null },
  { ship: "exotic", folder: "public/exotic", dropped: null },
  { ship: "sail", folder: "public/sail", dropped: null },
  { ship: "fighter", folder: "public/fighter", dropped: null },
  { ship: "dropship", folder: "public/dropship", dropped: null },
  { ship: "scientific", folder: "public/scientific", dropped: null },
  { ship: "shuttle", folder: "public/shuttle", dropped: null },
];

function json<T>(file: string): T {
  return JSON.parse(readFileSync(path.join(ROOT, file), "utf8"));
}

// A ship's core, built from its files as the page builds it.
function coreOf(
  ship: string,
  folder: string,
  dropped: string | null,
): TreeCore {
  const parts = json<Parts>(path.join(folder, "parts.json"));
  const groups = json<PartGroup[]>(`lib/archive/${ship}-groups.json`).filter(
    (group) => group.id !== dropped,
  );
  const idsFile = `lib/archive/${ship}-ids.json`;
  const ids = existsSync(path.join(ROOT, idsFile))
    ? json<Record<string, string>>(idsFile)
    : {};
  return treeCore(parts, groups, ids);
}

// Every reachable pick, once, from the start: those the walk does not stand on, and the groups never reached.
function walk(core: TreeCore) {
  const tried = new Set<string>();
  const reached = new Set<string>();
  const wrong: string[] = [];
  // A group behind another pick (the frame's skirting behind Hull plates Without) has its turn: the states a pick
  // makes are explored in turn.
  const states: Assignment[] = [core.start];
  for (let at = 0; at < states.length; at += 1) {
    const assignment = states[at];
    const choice = choiceOf(core, assignment);
    for (const group of core.groups) {
      if (choice[group.id] === undefined) {
        continue;
      }
      reached.add(group.id);
      for (const option of group.options) {
        const key = `${group.id}:${option.id}`;
        if (tried.has(key)) {
          continue;
        }
        tried.add(key);
        const next = pick(core, assignment, group, option.id);
        const stands = choiceOf(core, next)[group.id];
        if (stands !== option.id) {
          wrong.push(`${key} stands on ${stands}`);
        }
        states.push(next);
      }
    }
  }
  const unreached = core.groups
    .filter((group) => !reached.has(group.id))
    .map((group) => group.id);
  return { wrong, unreached };
}

describe.each(SHIPS)("the $ship builder", ({ ship, folder, dropped }) => {
  const core = coreOf(ship, folder, dropped);

  it("holds a part in every list at the start", () => {
    const empty = core.start.flatMap((key, at) =>
      key === undefined ? [at] : [],
    );
    expect(empty).toEqual([]);
  });

  it("stands on every option picked, and reaches every group", () => {
    const { wrong, unreached } = walk(core);
    expect({ wrong, unreached }).toEqual({ wrong: [], unreached: [] });
  });
});
