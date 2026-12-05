# What data reaches the browser

The site reads its data files on the server. A client component gets only the values it shows, as props, except where
the browser computes with a whole file (the `react` rule, Server and client components). Each such import has a
comment right above it saying why.

## Whole files in the browser

| File | Who reads it in the browser | Why whole |
|---|---|---|
| `lib/archive/recipes.json` | the recipe pages, and the recipe trees of the Crafting guides (loaded lazily) | a card opens any item's card, and the filter runs over every recipe (`docs/recipes.md`) |
| `lib/archive/item-values.json` | the luck calculator (`lib/archive/items.ts`) | it rates any type and class a visitor picks |
| `lib/archive/*-groups.json`, `*-looks.json`, `shuttle-ids.json` | each ship builder (`lib/archive/*-parts.ts`, `*-paint.ts`) | the builder draws every part of its ship, in any look |
| `lib/archive/about-stats.json` | `/about` (`lib/archive/about.ts`) | the funnel and its tables read nearly every number |

The starship builder holds six hulls behind tabs. A visitor builds one hull at a time, so each hull's parts are a
`next/dynamic` of their own (`components/archive/StarshipFinder.tsx`). Only the open tab's file loads, and the server
still renders the first tab whole.

## Read on the server only

- The guides' data and texts, `statistics.json` and the catalogues of `lib/i18n/` (`docs/guide-numbers.md`).
- The menu file `statistics-menu.json` and the game's version `game.json`. The layout passes the shell the menu
  (`siteMenu`), the footer's guide links (`footerGuides`, two strings a link) and the version string.

## The check

`test/client-boundary.test.ts` follows every page's and layout's static imports. It fails when a client module reaches
`statistics.json` or `lib/i18n/`, or `recipes.json` outside the recipe pages, and when a client module imports any
`*.json` without a comment right above the import. A dynamic `import()` is not followed.
