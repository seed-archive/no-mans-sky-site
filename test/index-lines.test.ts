import type { MenuItem } from "@seed-archive/ui/menu";
import { describe, expect, it, vi } from "vitest";

import { siteMenu } from "../lib/archive/menu";

// The menu is built on the server; Next.js resolves `server-only` itself, so a test in Node stands it in.
vi.mock("server-only", () => ({}));
import { LANGUAGES } from "../lib/i18n/languages";
import { messageOf } from "../lib/i18n/messages";

// An index line (the owner, 2026-12-04; the portal's docs/seo.md, "An index line"): the index draws a page's name as a
// bold link and its description below, so the description stands alone. It starts with a capital, carries no mark
// of the old "<link>name</link>: …" shape, is 160 characters or fewer, and does not open by repeating the name
// above it (a word of the name may still stand inside the sentence).
const MOST_CHARACTERS = 160;

// Every entry with a page, a section's groups included: a group is a divider, its pages are entries.
function entries(items: MenuItem[]): MenuItem[] {
  return items.flatMap((item) => [
    item,
    ...entries(item.children ?? []),
    ...entries((item.groups ?? []).flatMap((group) => group.children)),
  ]);
}

function lineOf(language: (typeof LANGUAGES)[number], item: MenuItem): string {
  const values = Object.fromEntries(
    Object.entries(item.lineValues ?? {}).map(([key, value]) => [
      key,
      String(value),
    ]),
  );
  return messageOf(language, item.line!, values);
}

const LINES = LANGUAGES.flatMap((language) =>
  entries(siteMenu(language))
    .filter((item) => item.line)
    .map((item) => ({
      language,
      label: item.label,
      line: lineOf(language, item),
    })),
);

describe("index lines", () => {
  it.each(LINES)(
    "$language $label: starts with a capital",
    ({ line, language }) => {
      const first = line[0];
      expect(first).toEqual(first.toLocaleUpperCase(language));
    },
  );

  it.each(LINES)(
    "$language $label: stands alone, without the old link mark",
    ({ line }) => {
      expect(line).not.toMatch(/<\/?(link|b)>/);
    },
  );

  it.each(LINES)("$language $label: fits the length", ({ line }) => {
    expect(line.length, line).toBeLessThanOrEqual(MOST_CHARACTERS);
  });

  it.each(LINES)(
    "$language $label: does not open with the name",
    ({ line, label, language }) => {
      const opening = line
        .toLocaleLowerCase(language)
        .startsWith(label.toLocaleLowerCase(language));
      expect(opening, line).toEqual(false);
    },
  );
});
