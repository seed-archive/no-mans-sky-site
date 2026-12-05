import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// The `react` rule, Server and client components: a page is a server component,
// and no client component carries a data file the browser does not compute with.
// In the App Router a "use client" file and everything it imports statically
// become the route's browser JavaScript, so the test follows each page's static
// imports and collects the modules reached through a client file. A dynamic
// `import()` is not followed: `next/dynamic` loads it only where it is drawn.

const ROOT = path.resolve(__dirname, "..");

// The data files no client module may reach.
const STATISTICS = "lib/archive/statistics.json";
const RECIPES = "lib/archive/recipes.json";
const CATALOGUES = "lib/i18n/";

// The pages that draw the recipe book in the browser and so carry
// `recipes.json` (`docs/recipes.md`): the filter and the cards compute with all
// of it. The guides draw recipe trees only through the lazy wrappers.
const RECIPE_PAGES = [
  "app/[lang]/tools/cooking-recipes/page.tsx",
  "app/[lang]/tools/crafting-recipes/page.tsx",
];

// The one module that imports `recipes.json` for the browser; the comment
// above its import says why.
const RECIPE_READER = "lib/crafting.ts";

const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

// A static import or re-export of a value, within one statement; `import type`
// is erased, and `import(` is dynamic.
const STATIC_IMPORT =
  /^\s*(?:import\s+(?!type\s)(?:[^;'"]*?\sfrom\s+)?|export\s+(?!type\s)(?:\*|\{)[^;'"]*?\sfrom\s+)["']([^"']+)["']/gm;

const USE_CLIENT =
  /^(?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/))*\s*["']use client["']/;

function source(file: string) {
  return readFileSync(path.join(ROOT, file), "utf8");
}

function isClient(file: string) {
  return /\.tsx?$/.test(file) && USE_CLIENT.test(source(file));
}

// The repository file an import names, or none for a package.
function resolved(from: string, name: string): string | undefined {
  const base = name.startsWith("@/")
    ? name.slice(2)
    : name.startsWith(".")
      ? path.join(path.dirname(from), name)
      : undefined;
  if (base === undefined) {
    return undefined;
  }
  const found = EXTENSIONS.map((extension) => base + extension).find(
    (file) => existsSync(path.join(ROOT, file)) && /\.\w+$/.test(file),
  );
  if (!found) {
    throw new Error(`${from}: cannot resolve ${name}`);
  }
  return found;
}

function importsOf(file: string): string[] {
  if (!/\.tsx?$/.test(file)) {
    return [];
  }
  return Array.from(source(file).matchAll(STATIC_IMPORT), (match) =>
    resolved(file, match[1]),
  ).filter((found): found is string => found !== undefined);
}

// Every module a page sends to the browser: those reached through a client
// file by static imports.
function browserModules(page: string): Set<string> {
  const browser = new Set<string>();
  const seen = new Set<string>();
  const visit = (file: string, client: boolean) => {
    const inBrowser = client || isClient(file);
    const key = `${file}:${inBrowser}`;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    if (inBrowser) {
      browser.add(file);
    }
    for (const next of importsOf(file)) {
      visit(next, inBrowser);
    }
  };
  visit(page, false);
  return browser;
}

const ENTRIES = readdirSync(path.join(ROOT, "app"), { recursive: true })
  .map((entry) => path.join("app", String(entry)))
  .filter((file) => /(?:^|\/)(?:page|layout)\.tsx$/.test(file))
  .sort();

describe("pages and layouts", () => {
  it.each(ENTRIES)("%s is a server component", (entry) => {
    const client = isClient(entry);
    expect(client).toBe(false);
  });
});

describe("data the browser receives", () => {
  it.each(ENTRIES)("%s sends no guide data or catalogue", (entry) => {
    const sent = [...browserModules(entry)].filter(
      (file) => file === STATISTICS || file.startsWith(CATALOGUES),
    );
    expect(sent.filter((file) => file.endsWith(".json"))).toEqual([]);
  });

  it.each(ENTRIES)("%s sends the recipe book only if it draws it", (entry) => {
    const sent = browserModules(entry).has(RECIPES);
    expect(sent).toBe(RECIPE_PAGES.includes(entry));
  });

  // A client module imports a whole data file only where the browser computes
  // with all of it, and says so in a comment right above the import.
  it.each(ENTRIES)("%s says why at every data file it sends", (entry) => {
    const silent = [...browserModules(entry)].flatMap((file) => {
      const lines = /\.tsx?$/.test(file) ? source(file).split("\n") : [];
      return lines
        .map((line, at) => ({ line, above: lines[at - 1] ?? "" }))
        .filter(
          ({ line, above }) =>
            /^import .* from "[^"]+\.json";$/.test(line) &&
            !/^\/\/ /.test(above) &&
            !/^import .* from "[^"]+\.json";$/.test(above),
        )
        .map(({ line }) => `${file}: ${line}`);
    });
    expect(silent).toEqual([]);
  });

  it("says why at the one browser import of the recipe book", () => {
    const lines = source(RECIPE_READER).split("\n");
    const at = lines.findIndex((line) =>
      line.includes('from "@/lib/archive/recipes.json"'),
    );
    expect(lines[at - 1]).toMatch(/^\/\/ /);
    expect(source(RECIPE_READER)).toContain("computes with all of it");
  });
});
