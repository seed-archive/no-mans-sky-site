import "server-only";

import type { MenuItem } from "@seed-archive/ui/menu";

import statisticsMenu from "@/lib/archive/statistics-menu.json";
import { guidePath, QUESTS_PATH, questPath } from "@/lib/archive/guides";
import { PAGE_KINDS } from "@/lib/archive/kinds";
import {
  databasePath,
  kindPath,
  TOOLS_PATH,
  toolPath,
} from "@/lib/archive/paths";
import { pageTopic } from "@/lib/archive/statistics";
import { TOOLS } from "@/lib/archive/tools";
import { localPath, type Language } from "@/lib/i18n/languages";
import { messageOf } from "@/lib/i18n/messages";
import { menuText } from "@/lib/i18n/statistics";

// The footer's guides: one link a group, to its first guide under that guide's
// name, since a group has no page of its own; built here so the client footer
// gets two strings a link and no menu file.
export function footerGuides(language: Language) {
  return statisticsMenu.map((group) => ({
    href: guidePath(group.pages[0].slug),
    label: menuText(language, group.pages[0].title),
  }));
}

// A guide's or a quest's line on an index is `menuLine.page` (`{fact}`), the
// page's own fact from the catalogue, so the index and the page's description
// share one sentence (the coordinator, 2026-11-30); the index draws the page's
// name above it (the owner, 2026-12-04: an index line is the name as a bold
// link, the description below).
function pageValues(slug: string, language: Language) {
  return { fact: pageTopic(slug, language).fact };
}

// The section's one menu (the portal's docs/seo.md, "One menu, one kind of
// index page"): the header and every index page are built from it by
// `@seed-archive/ui/menu`. Labels are in the page's language, every `href`
// carries it, and each `line` is a message id of lib/i18n/<language>.json.
// `tour` marks a section for the guided tour of /about. A group is a divider
// only, in `groups`: no page and no `href` (the owner, 2026-12-06). A section
// is split into groups only where its pages fall into kinds a player tells
// apart, and then wholly, in two groups or more, none of one page (the
// portal's docs/seo.md, Groups by meaning, all or none; `test/menu.test.ts`):
// the guides by item, the quests by who sets them. The Database is one list,
// its pages kinds of record; the tools are one list, their kinds (ship
// builders, recipes, a find's rating, the planet) too uneven to split whole.

// The quests by who sets them, from the generator's notes on each: the main
// story, the base computer and the base's specialists, the side stories a
// place or a find starts, and the reference pages, which are no quests.
export const QUEST_GROUPS = [
  { id: "menuGroup.story", quests: ["the-artemis-path", "the-atlas-path"] },
  {
    id: "menuGroup.base",
    quests: [
      "base-computer-archives",
      "expanding-the-base",
      "scientific-research",
      "weapons-research",
      "agricultural-research",
      "exocraft-technician",
    ],
  },
  {
    id: "menuGroup.sideStories",
    quests: [
      "a-trace-of-metal",
      "in-stellar-multitudes",
      "dreams-of-the-deep",
      "they-who-returned",
      "starbirth",
      "lost-in-space",
    ],
  },
  { id: "menuGroup.expeditions", quests: ["expeditions", "puzzles"] },
];

export function siteMenu(language: Language): MenuItem[] {
  const href = (path: string) => localPath(language, path);
  const label = (id: string) => messageOf(language, id);
  return [
    {
      label: label("archive.browse"),
      href: href(databasePath()),
      line: "menuLine.database",
      tour: "browse",
      children: PAGE_KINDS.map((kind) => ({
        label: label(`kinds.${kind}`),
        href: href(kindPath(kind)),
        line: `kindLine.${kind}`,
      })),
    },
    {
      label: label("archive.statistics"),
      href: href("/guides"),
      line: "menuLine.guides",
      tour: "statistics",
      groups: statisticsMenu.map((group) => ({
        label: menuText(language, group.title),
        children: group.pages.map((page) => ({
          label: menuText(language, page.title),
          href: href(guidePath(page.slug)),
          line: "menuLine.page",
          lineValues: pageValues(page.slug, language),
        })),
      })),
    },
    {
      label: label("archive.quests"),
      href: href(QUESTS_PATH),
      line: "menuLine.quests",
      groups: QUEST_GROUPS.map((group) => ({
        label: label(group.id),
        children: group.quests.map((slug) => ({
          label: pageTopic(slug, language).title,
          href: href(questPath(slug)),
          line: "menuLine.page",
          lineValues: pageValues(slug, language),
        })),
      })),
    },
    {
      label: label("archive.tools"),
      href: href(TOOLS_PATH),
      line: "menuLine.tools",
      tour: "tools",
      children: TOOLS.map((tool) => ({
        label: label(tool.id),
        href: href(toolPath(tool.slug)),
        line: `toolLine.${tool.slug}`,
      })),
    },
  ];
}
