# Quests

The Quests section: what each mission of the game gives and how to pass it.

## Pages

| Path | Page | What it shows |
|---|---|---|
| `/quests` | `app/[lang]/quests/page.tsx` | the index of the menu's Quests group (`SiteIndex`, [menu](menu.md)) |
| `/quests/<slug>` | `app/[lang]/quests/[slug]/page.tsx` | one quest, drawn as a guide is: `content/<language>/quests/<slug>.md` with its numbers, tables and charts |

## Data

- The No Man's Sky generator writes each quest into `lib/archive/statistics.json` beside the guides: a page under
  `pages.<slug>` (title, fact, numbers, tables, all as catalogue keys) and its slug, in order, under `quests`. Quests
  stay off the guides' `order`, so no guide's trail or "next guide" reaches them.
- `lib/archive/quests.ts` reads them:
  - `QUESTS`, the quests in English, for the routes (`generateStaticParams`) and the sitemap;
  - `questsIn(language)`, the quests in a language, for the `/quests` description;
  - `questOf(slug, language)`, one quest in a language, or `undefined` for a slug that is not a quest (a guide's
    slug included).
- A quest's title is the game's own name of the mission, from the game's tables
  (`lib/i18n/statistics/game/<language>.json`); its fact and table texts come from the catalogue
  (`lib/i18n/statistics/<language>.json`), as a guide's do.

## A quest page

- `generateMetadata`: the `<title>` is `meta.page` around `archive.guideTitle` with the quest's title, and the
  description is its fact, both in the page's language; `localMetadata` adds the canonical and hreflang.
- The page answers 307 to English for a language the quest is not translated into (`requireTranslation`), and 404
  for a slug that is not a quest.
- The trail is Home → Quests → the quest's title, and the article's structured data carries the same title and
  fact, all in the page's language.
- The footer links four quests by fixed slugs (`FOOTER_QUESTS` in `components/archive/ArchiveShell.tsx`).

## Tests

`test/quests.test.ts`: a quest's title in each of the four languages is the game's own name, both from `questOf`
and in `questsIn`, and a guide's slug is no quest.
