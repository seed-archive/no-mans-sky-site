import { SectionIndex } from "@seed-archive/ui/menu";

import { StructuredData } from "@/components/archive/StructuredData";
import { siteMenu } from "@/lib/archive/menu";
import { trailData } from "@/lib/archive/trail";
import { localPath } from "@/lib/i18n/languages";
import type { Language } from "@/lib/i18n/languages";
import { messageOf } from "@/lib/i18n/messages";

export interface ISiteIndexProps {
  language: Language;
  // The index's path without the language: `/guides`, `/tools`.
  path: string;
}

// An index page's body: the shared `SectionIndex` over the section's menu, and
// its way back as a search engine reads it, Home › the section (every index is
// a section of the menu's first level).
export function SiteIndex({ language, path }: ISiteIndexProps) {
  const menu = siteMenu(language);
  const href = localPath(language, path);
  const home = {
    name: messageOf(language, "archive.home"),
    href: localPath(language, "/"),
  };
  const section = menu.find((item) => item.href === href)!;
  return (
    <>
      <StructuredData data={trailData([home, { name: section.label }])} />
      <SectionIndex menu={menu} href={href} home={home} />
    </>
  );
}
