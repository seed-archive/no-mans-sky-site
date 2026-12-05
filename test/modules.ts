import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

// The module graph of the App Router as the browser gets it: a "use client" file and everything it imports become the
// route's browser JavaScript. Shared by the tests of what a page sends to the browser.

export const ROOT = path.resolve(__dirname, "..");

const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

// A static import or re-export of a value, within one statement; `import type` is erased.
const STATIC_IMPORT =
  /^\s*(?:import\s+(?!type\s)(?:[^;'"]*?\sfrom\s+)?|export\s+(?!type\s)(?:\*|\{)[^;'"]*?\sfrom\s+)["']([^"']+)["']/gm;

// A dynamic `import("…")`: `next/dynamic` loads it where it is drawn.
const DYNAMIC_IMPORT = /\bimport\(\s*["']([^"']+)["']\s*\)/g;

const USE_CLIENT =
  /^(?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/))*\s*["']use client["']/;

export function source(file: string) {
  return readFileSync(path.join(ROOT, file), "utf8");
}

export function isClient(file: string) {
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

function importsOf(file: string, dynamic: boolean): string[] {
  if (!/\.tsx?$/.test(file)) {
    return [];
  }
  const text = source(file);
  const names = [
    ...Array.from(text.matchAll(STATIC_IMPORT), (match) => match[1]),
    ...(dynamic
      ? Array.from(text.matchAll(DYNAMIC_IMPORT), (match) => match[1])
      : []),
  ];
  return names
    .map((name) => resolved(file, name))
    .filter((found): found is string => found !== undefined);
}

// Every module a page or layout sends to the browser: those reached through a client file, by static imports, and by
// dynamic ones too when `dynamic` is set (what the browser may load later, as a tab opens).
export function browserModules(entry: string, dynamic = false): Set<string> {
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
    for (const next of importsOf(file, dynamic)) {
      visit(next, inBrowser);
    }
  };
  visit(entry, false);
  return browser;
}

// Every page and layout of the app.
export const ENTRIES = readdirSync(path.join(ROOT, "app"), { recursive: true })
  .map((entry) => path.join("app", String(entry)))
  .filter((file) => /(?:^|\/)(?:page|layout)\.tsx$/.test(file))
  .sort();
