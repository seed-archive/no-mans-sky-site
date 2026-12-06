import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// `.env.sample` is the one local environment's template (the kit's site-code rule, Local environment): copied to
// `.env.local`, it names every variable the code reads, and nothing else.

const ROOT = path.resolve(__dirname, "..");

// Set by Node.js, Next.js or Vercel, never by us.
const PLATFORM = ["NODE_ENV", "NEXT_RUNTIME", "NEXT_PUBLIC_VERCEL_ENV"];

// Sentry runs on the production deploy only: its variables live in Vercel's Production environment, and no local file
// names them (the archive's rule, Sentry: production only).
const PRODUCTION_ONLY = /^(?:NEXT_PUBLIC_)?SENTRY_/;

// Every source file of the app: its folders, and the config and instrumentation files at the root.
function sources(): string[] {
  const folders = ["app", "components", "lib"].flatMap((folder) =>
    readdirSync(path.join(ROOT, folder), { recursive: true })
      .map((entry) => path.join(folder, String(entry)))
      .filter((file) => /\.tsx?$/.test(file)),
  );
  const root = readdirSync(ROOT).filter((file) =>
    /^(?:proxy|next\.config|instrumentation.*|sentry\..*)\.ts$/.test(file),
  );
  return [...folders, ...root];
}

const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

const READ = [
  ...new Set(
    sources().flatMap((file) =>
      Array.from(
        read(file).matchAll(/process\.env\.([A-Z0-9_]+)/g),
        (found) => found[1],
      ),
    ),
  ),
].sort();

const SAMPLE = Array.from(
  read(".env.sample").matchAll(/^([A-Z0-9_]+)=/gm),
  (found) => found[1],
);

// What the local Supabase reads (`env(NAME)` in supabase/config.toml, outside a comment).
const SUPABASE = Array.from(
  read("supabase/config.toml").matchAll(/^[^#\n]*env\(([A-Z0-9_]+)\)/gm),
  (found) => found[1],
);

describe(".env.sample", () => {
  it("names every variable the code reads", () => {
    const missing = READ.filter(
      (name) =>
        !PLATFORM.includes(name) &&
        !PRODUCTION_ONLY.test(name) &&
        !SAMPLE.includes(name),
    );
    expect(missing).toEqual([]);
  });

  it("names nothing the code or the local Supabase does not read", () => {
    const unread = SAMPLE.filter(
      (name) => !READ.includes(name) && !SUPABASE.includes(name),
    );
    expect(unread).toEqual([]);
  });

  it("names no Sentry variable", () => {
    const sentry = SAMPLE.filter((name) => PRODUCTION_ONLY.test(name));
    expect(sentry).toEqual([]);
  });

  it("gives the section's address with its prefix", () => {
    const base = read(".env.sample").match(/^NEXT_PUBLIC_BASE_URL=(.*)$/m)?.[1];
    expect(base).toEqual("http://localhost:5010/no-mans-sky");
  });
});
