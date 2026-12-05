import { defineConfig } from "vitest/config";

// The site's modules import each other through the `@/` paths of tsconfig.json;
// a test that loads one needs Vite to resolve them the same way.
export default defineConfig({ resolve: { tsconfigPaths: true } });
