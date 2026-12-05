// Every address of the Database and the tools, built here and never typed (the
// owner, 2026-11-24). The paths carry no language: a link adds it.
//
// The catalog is the Database, under its menu segment: /database, its lists
// /database/<kind>, its records /database/<kind>/<id>. A tool stands at
// /tools/<tool>: its group is a divider of the menu only (the owner,
// 2026-12-06). Imported by next.config.ts too, so only relative imports.

import { KINDS, type Kind } from "./kinds";
import type { ToolSlug } from "./tools";

export const DATABASE_PATH = "/database";

export const TOOLS_PATH = "/tools";

export function databasePath() {
  return DATABASE_PATH;
}

export function kindPath(kind: Kind) {
  return `${DATABASE_PATH}/${kind}`;
}

export function recordPath(kind: Kind, id: string) {
  return `${kindPath(kind)}/${id}`;
}

export function toolPath(slug: ToolSlug) {
  return `${TOOLS_PATH}/${slug}`;
}

// The Markdown keeps the short links `/<kind>/<id>` to the Database
// (`site-voice.md` → Links), so a move needs no edit of the text; they are made
// long here, their section or query kept.
const SHORT_RECORD = new RegExp(`\\]\\(/(${KINDS.join("|")})(?=[/)#?])`, "g");

export function longArchiveLinks(markdown: string) {
  return markdown.replace(
    SHORT_RECORD,
    (_, kind: string) => `](${DATABASE_PATH}/${kind}`,
  );
}
