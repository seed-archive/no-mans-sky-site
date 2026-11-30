# The menu, the header and the index pages

One menu feeds the header and every index page (the portal's `docs/seo.md`, "One menu, one kind of index page"). The
structure and the styles are `@seed-archive/ui/menu`'s; this section gives only the words.

## The menu

`siteMenu(language)` in `lib/archive/menu.ts`, built on the server in the page's language. Every entry is a page, and
every `href` carries the language (`localPath`):

| Section | Its index | Under it |
|---|---|---|
| Database | `/database` | each list of `PAGE_KINDS` |
| Guides | `/guides` | each group of `statistics-menu.json` (its index `/guides/<group>`), then its guides |
| Quests | `/quests` | each quest of `statistics.json` → `quests` |
| Tools | `/tools` | each group of `TOOL_GROUPS` (its index `/tools/<group>`), then its tools |

- **Labels** are the page's language: messages of `lib/i18n/<language>.json`, and for the guides and quests the
  catalogue's titles (`menuText`, `pageTopic`).
- **Lines** (`line`, a message id) are the sentences an index shows, `<link>` around the words that name the page:
  - a section's or a tool group's own sentence, the lead of its index: `menuLine.<section>`,
    `menuLine.toolGroup.<group>`; a guide group has none;
  - a list of the Database: `kindLine.<kind>`; a tool: `toolLine.<tool>`;
  - a guide or a quest: `pageLine.<slug>`, made on the server by `pageLines(language)` from one shape a language,
    `menuLine.page` (`<link>{title}</link>: {fact}`), with the page's title and `fact` from the catalogue, so the index
    and the page's description share one sentence. The layout adds these messages to the page's messages. The shared
    `line` takes no values, so `pageLineOf` (`lib/i18n/messages.ts`) puts the title and the fact into the shape
    itself, each quoted for ICU (`'`, braces, `<` and `>`), and `test/menu-lines.test.ts` checks that a title and a
    fact holding those marks and `#` come out as written in every language.
- **Tour marks**: a section's `tour` (`browse`, `statistics`, `tools`) and the header's `menuTour` (`menu`) are the
  `data-tour` marks `GuidedTour` lights on `/about`.

## The header

`ArchiveShell` draws the shared `SiteHeader` with the menu the layout passes down (`Providers` → `ArchiveShell`): the
portal's name as a plain link, the game's name to the section's home, the menu, the language switcher
(`HeaderLanguages`) and, for a signed-in visitor, the account menu with Your likes. `BAR_HEIGHT` sets how far an anchor
scrolls below the bar. Its screen-reader texts are `archive.header.menu` and `archive.header.submenu`.

## The index pages

Every index page renders `SiteIndex` (`components/archive/SiteIndex.tsx`): the shared `SectionIndex` over the menu, at
the page's own `href`, with Home as the trail's first step, and the same trail as a search engine reads it
(`StructuredData`, from `menuPath`). No index page has text of its own.

| Page | Description (meta) |
|---|---|
| `/database` | `menuLine.database` as plain text (`plainMessageOf`) |
| `/guides` | `guidesPage.description` |
| `/guides/<group>` | `archive.groupDescription`, the group's guides listed |
| `/quests` | `meta.quests.description`, the quests listed |
| `/tools` | `meta.tools.description` |
| `/tools/<group>` | `menuLine.toolGroup.<group>` as plain text (`ToolGroupPage`) |

A page added to the menu appears in the header, the drawer and its index at once; a new line needs its message in all
four languages (`npm test` fails on one missing).
