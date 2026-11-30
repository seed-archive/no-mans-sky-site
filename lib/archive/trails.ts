import "server-only";

import type { Kind } from "@/lib/archive/kinds";
import {
  databasePath,
  kindPath,
  recordPath,
  toolGroupOf,
  toolGroupPath,
  TOOLS_PATH,
} from "@/lib/archive/paths";
import type { ToolSlug } from "@/lib/archive/tools";
import { TOOLS } from "@/lib/archive/tools";
import type { TrailStep } from "@/lib/archive/read";
import type { PageStep } from "@/lib/archive/trail";
import type { Language } from "@/lib/i18n/languages";
import { messageOf } from "@/lib/i18n/messages";

// The trails of the Database and the tools, every step's name a message of the
// page's language; the paths carry no language, `Trail` adds it.

const home = (language: Language): PageStep => ({
  name: messageOf(language, "archive.home"),
  href: "/",
});

// Home › Database, the start of every Database trail.
function database(language: Language): PageStep[] {
  return [
    home(language),
    { name: messageOf(language, "archive.browse"), href: databasePath() },
  ];
}

// Home › Database › <kind>.
export function kindTrail(language: Language, kind: Kind): PageStep[] {
  return [
    ...database(language),
    { name: messageOf(language, `kinds.${kind}`) },
  ];
}

// Home › Database › <kind list> › every record above › the record. A kind with
// no list of its own (a space station) skips that step.
export function recordTrail(
  language: Language,
  kind: Kind,
  name: string,
  above: TrailStep[],
  hasList: boolean,
): PageStep[] {
  return [
    ...database(language),
    ...(hasList
      ? [{ name: messageOf(language, `kinds.${kind}`), href: kindPath(kind) }]
      : []),
    ...above.map((step) => ({
      name: step.name,
      href: recordPath(step.kind, step.id),
    })),
    { name },
  ];
}

function tools(language: Language): PageStep[] {
  return [
    home(language),
    { name: messageOf(language, "archive.tools"), href: TOOLS_PATH },
  ];
}

// Home › Tools › <group> › <tool>.
export function toolTrail(language: Language, slug: ToolSlug): PageStep[] {
  const group = toolGroupOf(slug);
  const tool = TOOLS.find((one) => one.slug === slug);
  return [
    ...tools(language),
    ...(group
      ? [
          {
            name: messageOf(language, group.id),
            href: toolGroupPath(group.slug),
          },
        ]
      : []),
    { name: messageOf(language, tool?.id ?? "") },
  ];
}
