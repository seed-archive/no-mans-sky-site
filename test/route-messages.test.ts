import { describe, expect, it } from "vitest";

import en from "../lib/i18n/en.json";
import { ROUTE_MESSAGES, SHELL_MESSAGES } from "../lib/i18n/route-messages";
import { browserModules, ENTRIES, source } from "./modules";

// The browser gets the messages of the shell everywhere and of a page's own client parts on that page alone
// (`lib/i18n/route-messages.ts`). An id a client module may format and no list holds would print as the id itself,
// so the test reads every client module a page or the layout may send, dynamic imports included, for the ids it names:
// an id in quotes that the catalogue holds, or the start of an id built in a template (`kinds.${kind}`).

type Nested = { [key: string]: string | Nested };

function flat(node: Nested, prefix = ""): string[] {
  return Object.entries(node).flatMap(([key, value]) => {
    const id = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? [id] : flat(value, id);
  });
}

const IDS = new Set(flat(en));
const EXACT = /["'`]([a-zA-Z][\w-]*(?:\.[\w-]+)+)["'`]/g;
const TEMPLATE = /`([a-zA-Z][\w-]*(?:\.[\w-]+)*)\.\$\{/g;

// The ids, and the starts of built ids, the browser modules of an entry name.
function needed(entry: string): string[] {
  const found = new Set<string>();
  for (const file of browserModules(entry, true)) {
    if (!/\.tsx?$/.test(file)) {
      continue;
    }
    const text = source(file);
    for (const [, id] of text.matchAll(EXACT)) {
      if (IDS.has(id)) {
        found.add(id);
      }
    }
    for (const [, start] of text.matchAll(TEMPLATE)) {
      if ([...IDS].some((id) => id.startsWith(`${start}.`))) {
        found.add(start);
      }
    }
  }
  return [...found].sort();
}

function covered(id: string, paths: readonly string[]) {
  return paths.some((path) => id === path || id.startsWith(`${path}.`));
}

const LAYOUT = "app/[lang]/layout.tsx";
const PAGES = ENTRIES.filter((entry) => entry.endsWith("/page.tsx"));

// A page's path without its language: `app/[lang]/tools/x/page.tsx` → `/tools/x`.
function routeOf(page: string) {
  return page.replace(/^app\/\[lang\]/, "").replace(/\/page\.tsx$/, "") || "/";
}

describe("the shell's messages", () => {
  it("hold every id the layout's client modules name", () => {
    const missing = needed(LAYOUT).filter((id) => !covered(id, SHELL_MESSAGES));
    expect(missing).toEqual([]);
  });
});

describe.each(PAGES.map((page) => ({ route: routeOf(page), page })))(
  "$route",
  ({ route, page }) => {
    it("gets every id its client modules name", () => {
      const own = ROUTE_MESSAGES[route] ?? [];
      const missing = needed(page).filter(
        (id) => !covered(id, SHELL_MESSAGES) && !covered(id, own),
      );
      expect(missing).toEqual([]);
    });

    // A page with messages of its own hands them over: its content stands in `PageMessages` under its own route, given
    // as the route itself or as the page's `PATH`.
    it("hands over its own messages, under its own route", () => {
      const text = source(page);
      const given = text.match(/<PageMessages route=(?:"([^"]+)"|\{PATH\})/);
      const handed = given ? (given[1] ?? pathOf(text)) : undefined;
      expect(handed).toEqual(route in ROUTE_MESSAGES ? route : undefined);
    });
  },
);

// The page's `PATH`, as a tool page or `/about` builds it.
function pathOf(text: string) {
  const literal = text.match(/const PATH = "([^"]+)"/)?.[1];
  const slug = text.match(/const SLUG = "([^"]+)"/)?.[1];
  return literal ?? (slug ? `/tools/${slug}` : undefined);
}
