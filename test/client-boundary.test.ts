import { describe, expect, it } from "vitest";

import { browserModules, ENTRIES, isClient, source } from "./modules";

// The `react` rule, Server and client components: a page is a server component,
// and no client component carries a data file the browser does not compute with.
// In the App Router a "use client" file and everything it imports statically
// become the route's browser JavaScript, so the test follows each page's static
// imports and collects the modules reached through a client file. A dynamic
// `import()` is not followed: `next/dynamic` loads it only where it is drawn.

// The data files no client module may reach.
const STATISTICS = "lib/archive/statistics.json";
const RECIPES = "lib/archive/recipes.json";
const CATALOGUES = "lib/i18n/";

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

  // The recipe book stays on the server: a page and the endpoints send slices
  // of it (the portal's docs/crafting.md, The data), dynamic imports included.
  it.each(ENTRIES)("%s never sends the recipe book", (entry) => {
    const sent = browserModules(entry, true).has(RECIPES);
    expect(sent).toBe(false);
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
});
