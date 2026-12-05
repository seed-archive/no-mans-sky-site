# The menu, the header and the index pages

One menu feeds the header and every index page (the portal's `docs/seo.md`, "One menu, one kind of index page"). The
structure and the styles are `@seed-archive/ui/menu`'s; this section gives only the words.

## The menu

`siteMenu(language)` in `lib/archive/menu.ts`, built on the server in the page's language. Every `href` carries the
language (`localPath`). A section and a page have one; a group is a divider only (the portal's `docs/seo.md`, A group
is a divider only): a `MenuGroup` in the section's `groups`, with a label and its pages but no `href`, no index page
and no step in a trail. A page's address is its section and its slug, `/guides/<slug>`, `/tools/<tool>`, so page slugs
are unique within a section across its groups.

**Groups by meaning, all or none** (the portal's `docs/seo.md`): a section is split only where its pages fall into
kinds a player tells apart, never to break up a long list; then every page is in a group, with at least two groups
and none of one page.

| Section | Its index | Under it |
|---|---|---|
| Database | `/database` | each list of `PAGE_KINDS`, one list: kinds of record, never split |
| Guides | `/guides` | the groups of `statistics-menu.json` by item, written by the No Man's Sky generator |
| Quests | `/quests` | `QUEST_GROUPS`: Story, Base and research, Side stories, Expeditions and puzzles |
| Tools | `/tools` | `TOOLS`, one list |

The quests are grouped by who sets them: the main story; the base computer and the base's specialists; the side
stories a place or a find starts; the reference pages, which are no quests. The tools stay one list: their kinds
(ship builders, recipes, a find's rating, the planet) include kinds of one page, which no group may be.
`test/menu.test.ts` holds the rule, unique slugs, and that every quest, list and tool stands in the menu once, so a
quest the generator adds fails until a group names it.

- **Labels** are the page's language: messages of `lib/i18n/<language>.json` (a group's under `menuGroup.*`), and for
  the guides and quests the catalogue's titles (`menuText`, `pageTopic`).
- **Lines** (`line`, a message id) are the sentences an index shows, `<link>` around the words that name the page:
  - a section's own sentence, the lead of its index: `menuLine.<section>`; a group has none;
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
`next.config.ts`, `test/redirects.test.ts`). The groups they name are the ones the addresses held,
`OLD_GUIDE_GROUPS` and `OLD_TOOL_GROUPS`, fixed apart from the menu: a group renamed or joined in the menu moves no
address. A group whose slug is also a guide's (`galaxies`, `systems`, `freighters`) leads nowhere: `/guides/<slug>` is
that guide.

A page added to the menu appears in the header, the drawer and its index at once; a new line needs its message in all
four languages (`npm test` fails on one missing).
