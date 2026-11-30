import "server-only";

import type { MenuItem } from "@seed-archive/ui/menu";

import data from "@/lib/archive/statistics.json";
import statisticsMenu from "@/lib/archive/statistics-menu.json";
import {
  groupPath,
  guidePath,
  QUESTS_PATH,
  questPath,
} from "@/lib/archive/guides";
import { PAGE_KINDS } from "@/lib/archive/kinds";
import {
  databasePath,
  kindPath,
  TOOLS_PATH,
  toolGroupPath,
  toolPath,
} from "@/lib/archive/paths";
import { pageTopic } from "@/lib/archive/statistics";
import { TOOL_GROUPS } from "@/lib/archive/tools";
import { localPath, type Language } from "@/lib/i18n/languages";
import { messageOf, pageLineOf } from "@/lib/i18n/messages";
import { menuText } from "@/lib/i18n/statistics";

// The entries from the menu's top down to the one at `href`, or none: the
// way back of an index page, as `SectionIndex` draws it.
export function menuPath(menu: MenuItem[], href: string): MenuItem[] {
  for (const item of menu) {
    if (item.href === href) {
      return [item];
    }
    const below = menuPath(item.children ?? [], href);
    if (below.length) {
      return [item, ...below];
    }
  }
  return [];
}

// A guide's or a quest's `line` on an index: one message a page, made on the
// server from the shape `menuLine.page` (`<link>{title}</link>: {fact}`) with
// the page's own title and fact from the catalogue, so the index and the
// page's description share one sentence (the coordinator, 2026-11-30).
const pageLine = (slug: string) => `pageLine.${slug}`;

// Every guide's and quest's `line` in a language, for the page's messages.
export function pageLines(language: Language): Record<string, string> {
  return Object.fromEntries(
    [...data.order, ...data.quests].map((slug) => {
      const topic = pageTopic(slug, language);
      return [pageLine(slug), pageLineOf(language, topic.title, topic.fact)];
    }),
  );
}

// The section's one menu (the portal's docs/seo.md, "One menu, one kind of
// index page"): the header and every index page are built from it by
// `@seed-archive/ui/menu`. Labels are in the page's language, every `href`
// carries it, and each `line` is a message id of lib/i18n/<language>.json.
// `tour` marks a section for the guided tour of /about.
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
      children: statisticsMenu.map((group) => ({
        label: menuText(language, group.title),
        href: href(groupPath(group.slug)),
        children: group.pages.map((page) => ({
          label: menuText(language, page.title),
          href: href(guidePath(page.slug)),
          line: pageLine(page.slug),
        })),
      })),
    },
    {
      label: label("archive.quests"),
      href: href(QUESTS_PATH),
      line: "menuLine.quests",
      children: data.quests.map((slug) => ({
        label: pageTopic(slug, language).title,
        href: href(questPath(slug)),
        line: pageLine(slug),
      })),
    },
    {
      label: label("archive.tools"),
      href: href(TOOLS_PATH),
      line: "menuLine.tools",
      tour: "tools",
      children: TOOL_GROUPS.map((group) => ({
        label: label(group.id),
        href: href(toolGroupPath(group.slug)),
        line: `menuLine.toolGroup.${group.slug}`,
        children: group.tools.map((tool) => ({
          label: label(tool.id),
          href: href(toolPath(tool.slug)),
          line: `toolLine.${tool.slug}`,
        })),
      })),
    },
  ];
}
