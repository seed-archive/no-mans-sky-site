# The menu, the header and the index pages

One menu feeds the header and every index page (the portal's `docs/seo.md`, "One menu, one kind of index page"). The
structure and the styles are `@seed-archive/ui/menu`'s; this section gives only the words.

## The menu

`siteMenu(language)` in `lib/archive/menu.ts`, built on the server in the page's language. Every `href` carries the
language (`localPath`). A section and a page have one; a group is a divider only (the portal's `docs/seo.md`, A group
is a divider only): a `MenuGroup` in the section's `groups`, with a label and its pages but no `href`, no index page
and no step in a trail. A page's address is its section and its slug, `/guides/<slug>`, `/tools/<tool>`, so page slugs
are unique within a section across its groups (`test/menu-slugs.test.ts`).

| Section | Its index | Under it |
|---|---|---|
| Database | `/database` | each list of `PAGE_KINDS` (`children`) |
| Guides | `/guides` | each group of `statistics-menu.json` (`groups`), its guides under it |
| Quests | `/quests` | each quest of `statistics.json` → `quests` (`children`) |
| Tools | `/tools` | each group of `TOOL_GROUPS` (`groups`), its tools under it |

- **Labels** are the page's language: messages of `lib/i18n/<language>.json`, and for the guides and quests the
  catalogue's titles (`menuText`, `pageTopic`).
- **Lines** (`line`, a message id) are the sentences an index shows, `<link>` around the words that name the page:
  - a section's own sentence, the lead of its index: `menuLine.<section>`;
  - a tool group's sentence under its heading on `/tools`: `menuLine.toolGroup.<group>`; a guide group has none;
  - a list of the Database: `kindLine.<kind>`; a tool: `toolLine.<tool>`;
  - a guide or a quest: `line: "menuLine.page"` with `lineValues: { fact }`, the page's `fact` from the catalogue
    (`pageTopic`), drawn under the page's name, so the index and the page's description share one sentence.
- **Tour marks**: a section's `tour` (`browse`, `statistics`, `tools`) and the header's `menuTour` (`menu`) are the
  `data-tour` marks `GuidedTour` lights on `/about`.

## The header

`ArchiveShell` draws the shared `SiteHeader` with the menu the layout passes down (`Providers` → `ArchiveShell`): the
portal's name as a plain link, the game's name to the section's home, the menu, the language switcher
(`HeaderLanguages`) and, for a signed-in visitor, the account menu with Your likes. `BAR_HEIGHT` sets how far an anchor
scrolls below the bar. Its screen-reader texts are `archive.header.menu` and `archive.header.submenu`.

## The index pages

Every index page is a section's and renders `SiteIndex` (`components/archive/SiteIndex.tsx`): the shared
`SectionIndex` over the menu, at the page's own `href`, with Home as the trail's first step, and the same trail, Home ›
the section, as a search engine reads it (`StructuredData`). No index page has text of its own.

| Page | Description (meta) |
|---|---|
| `/database` | `menuLine.database` as plain text (`plainMessageOf`) |
| `/guides` | `guidesPage.description` |
| `/quests` | `meta.quests.description`, the quests listed |
| `/tools` | `meta.tools.description` |

A page's own trail is Home › its section › the page: a guide's in its page, a tool's from `toolTrail`
(`lib/archive/trails.ts`). The footer's Guides column links the first guide of each group, under that guide's name.

The old addresses of a group, `/guides/<group>/<slug>`, `/guides/<group>`, `/tools/<group>/<tool>` and
`/tools/<group>`, answer 308 in one hop to the page or the section's index, the language kept (`groupMoves` in
`next.config.ts`, `test/redirects.test.ts`). A group whose slug is also a guide's (`galaxies`, `systems`,
`freighters`) leads nowhere: `/guides/<slug>` is that guide.

A page added to the menu appears in the header, the drawer and its index at once; a new line needs its message in all
four languages (`npm test` fails on one missing).
