<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# No Man's Sky site

The No Man's Sky section of Seed Archive, live at https://seedarchive.gg/no-mans-sky/ (`basePath` `/no-mans-sky`,
`lib/site.ts`); the No Man's Sky generator fills its data. How to work and write code here is `.claude/rules/`; how the
games and the portal fit together is `.claude/rules/architecture.md`.

## Parts

| Part | What it is |
|---|---|
| `app` | Next.js routes: the Database (`database/[kind]`), `guides`, `quests`, the tools (`tools/<tool>`), `about`, the legal pages, `api` |
| `components` | `archive` (screens and widgets), `legal`, `providers` (theme, intl, auth) |
| `lib` | `site.ts` (the section's prefix), `archive` (queries, statistics, guides), `db` (Supabase client and generated types), `i18n` (messages) |
| `content` | Markdown of every long text, one folder a locale |
| `public` | pictures: ship part layers, renders, module icons, fonts |
| `supabase` | the schema: `migrations`, `config.toml` |
| `docs` | `seo.md`: the semantic core, the link map, the review before a release |
| `.github/workflows` | `production.yml`: a merge to `main` deploys and migrates production |

## Commands

Base branch: `dev`. Every change and pull request goes into `dev`; `main` is the production deploy, merged from `dev`
by the coordinator on a release.

Checks before a pull request, all of them green:

```bash
./node_modules/.bin/tsc --noEmit
npm run lint
npm test
npm run build
```

Run:

```bash
cp .env.sample .env.local      # the one local environment; fill it in (test/env-sample.test.ts keeps the sample whole)
npm run dev                    # the site on localhost:5010/no-mans-sky
./node_modules/.bin/supabase start   # the local database, Docker stack supabase_*_no-mans-sky-site
./node_modules/.bin/supabase migration up --local
npm run supabase:generate      # types from the local database
```

## Rules

How to work here is `.claude/rules/`: the archive's shared rules and this site's own (`repository`, `site-data`,
`site-voice`), written there by the rules sync from `.agents/config.json` and `.agents/rules/`. A rule of this site is
changed in `.agents/rules/`, never in `.claude/rules/`.
