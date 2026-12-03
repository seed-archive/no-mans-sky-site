import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { PartGroup } from "../lib/archive/builder/parts";
import {
  pick,
  treeCore,
  walkParts,
  type Parts,
  type TreeCore,
} from "../lib/archive/builder/tree";
import groups from "../lib/archive/shuttle-groups.json";
import ids from "../lib/archive/shuttle-ids.json";

const ROOT = join(import.meta.dirname, "..");
const PARTS = JSON.parse(
  readFileSync(join(ROOT, "public/shuttle/parts.json"), "utf8"),
) as Parts;

// The game's rule for a ship's walk: a list takes no step when the ship already
// holds the Id of one of its parts, and shows that part. So a walked list whose
// parts share an Id with a list walked before it stands on that Id. Returns the
// first list that breaks it, or null.
function brokenRule(core: TreeCore, walk: string[]) {
  const seen = new Map<string, number>();
  for (const key of walk) {
    const list = core.listOf.get(key);
    if (list === undefined) {
      continue;
    }
    const held = core.lists[list].parts
      .map((part) => part.layer ?? part.name)
      .map((part) => core.idOf.get(part))
      .find((id) => id !== undefined && seen.has(id) && seen.get(id) !== list);
    const id = core.idOf.get(key);
    if (held !== undefined && id !== held) {
      return key;
    }
    if (id !== undefined && !seen.has(id)) {
      seen.set(id, list);
    }
  }
  return null;
}

describe("the Shuttle's lists that share only some Ids", () => {
  const core = treeCore(PARTS, groups as PartGroup[], ids);

  it("knows the Ids of both lists of every such pair", () => {
    expect(core.idOf.get("_Accessory_F._Acc_A")).toBe("_ACC_A");
  });

  it("offers no pick the game cannot make", () => {
    const broken: string[] = [];
    for (const group of core.groups) {
      for (const option of group.options) {
        const assignment = pick(core, core.start, group, option.id);
        const walk = walkParts(core, assignment).map(([key]) => key);
        const key = brokenRule(core, walk);
        if (key !== null) {
          broken.push(`${group.id}=${option.id}: ${key}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });
});
