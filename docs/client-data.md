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

## Messages in the browser

The server formats every text of a server component itself; only client components need messages in the browser, and
only those reach it:

- The layout gives the shared `Providers` the shell's messages, `SHELL_MESSAGES` of `lib/i18n/route-messages.ts`: the
  package's own ids (`MESSAGE_KEYS`), the footer's labels, a heading's copied link, the Database's kinds.
- A page whose client parts use more wraps its content in `PageMessages` (`components/providers/PageMessages.tsx`)
  with its path as `route`. It picks, on the server in the page's language, the ids and namespaces `ROUTE_MESSAGES`
  lists for that path, and hands them to the shared `MessagesProvider`, which merges them into the layout's.
- Each entry of the lists is a message id or a namespace (a dotted path into `lib/i18n/<language>.json`). The
  Database's cards build labels from a field's name (`archive.${field}`), so their pages take the whole `archive`
  namespace.

`test/route-messages.test.ts` reads every client module the layout and each page may send, dynamic imports included.
It takes each quoted string the English catalogue holds as an id, and each template that builds one
(`kinds.${kind}`) as a namespace. It fails when the shell's or the page's lists miss one, and when a page with its
own list does not render `PageMessages` under its own path. A message a server component passes a client one as an
id is beyond its reach. `next build` prints a missing one as `MISSING_TRANSLATION` while it renders the static pages.

## Server data in the browser

Server state lives only in TanStack Query (the `react` rule, Server data), in the one `QueryClient` of
`lib/query-client.ts`:

- Reads are `useQuery`: the Database's lists, records and tabs, the home page's feed, and each ship builder's parts
  (`["ship-parts", folder]`), stage, paint and tone (`components/archive/builder/Ship.tsx`, `PartTiles.tsx`).
- The builders' pictures and baked textures, read outside React in `components/archive/builder/stage.ts`, go through the
  same client's `fetchQuery` (`["ship-layer", url]`, `["ship-texture", folder, layers]`), kept for the page's life; a
  failed load is asked again by the next caller.
- Writes are `useMutation`: a like (`LikeButton`), a screenshot (`PictureUpload`), a builder's search request
  (`Builder`, `search_requests`).
- A builder's failed load shows its notice with a reload, which asks the parts again and mounts the picture again.

`test/server-state.test.ts` reads every module a page may send to the browser. It fails on a module that calls
`fetch` or the browser's Supabase client without Query, on a request inside an effect, and on a module's own `Map` of
promises.

## The check

`test/client-boundary.test.ts` follows every page's and layout's static imports. It fails when a client module reaches
`statistics.json` or `lib/i18n/`, or `recipes.json` outside the recipe pages, and when a client module imports any
`*.json` without a comment right above the import. A dynamic `import()` is not followed.
