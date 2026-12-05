import { describe, expect, it } from "vitest";

import { browserModules, ENTRIES, source } from "./modules";

// Server state lives only in TanStack Query (the `react` rule, Server data): a browser read is a `useQuery` (or the
// app's `QueryClient` for a module outside React), a write a `useMutation`; never a request in an effect, and no cache
// of server answers of a module's own. The test reads every module a page may send to the browser.

const MODULES = [
  ...new Set(ENTRIES.flatMap((entry) => [...browserModules(entry, true)])),
]
  .filter((file) => /\.tsx?$/.test(file) && !file.startsWith("lib/db/"))
  .sort();

// A request to the server: the browser's Supabase client, or a fetch.
const REQUEST = /\bgetBrowserSupabase\(\)|\bfetch\(/;
// The ways into Query.
const QUERY =
  /\b(?:useQuery|useMutation|useSuspenseQuery|fetchQuery|prefetchQuery)\b/;

// The body of every `useEffect(() => { … })`, by its braces.
function effects(text: string): string[] {
  return [...text.matchAll(/useEffect\(\s*\(\)\s*=>\s*\{/g)].map((found) => {
    let depth = 1;
    let at = found.index + found[0].length;
    while (depth && at < text.length) {
      depth += text[at] === "{" ? 1 : text[at] === "}" ? -1 : 0;
      at += 1;
    }
    return text.slice(found.index, at);
  });
}

describe.each(MODULES)("%s", (file) => {
  const text = source(file);

  it("asks the server only through Query", () => {
    const outside = REQUEST.test(text) && !QUERY.test(text);
    expect(outside).toBe(false);
  });

  it("makes no request in an effect", () => {
    const requests = effects(text).filter((body) => REQUEST.test(body));
    expect(requests).toEqual([]);
  });

  it("keeps no cache of server answers of its own", () => {
    const caches = text.match(/new Map<[^>]*Promise</g) ?? [];
    expect(caches).toEqual([]);
  });
});
