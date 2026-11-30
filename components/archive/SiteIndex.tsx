import { SectionIndex } from "@seed-archive/ui/menu";

import { StructuredData } from "@/components/archive/StructuredData";
import { menuPath, siteMenu } from "@/lib/archive/menu";
import { trailData } from "@/lib/archive/trail";
import { localPath } from "@/lib/i18n/languages";
import type { Language } from "@/lib/i18n/languages";
import { messageOf } from "@/lib/i18n/messages";

export interface ISiteIndexProps {
  language: Language;
  // The index's path without the language: `/guides`, `/tools/ships`.
  path: string;
}

// An index page's body: the shared `SectionIndex` over the section's menu, and
// its way back as a search engine reads it.
export function SiteIndex({ language, path }: ISiteIndexProps) {
  const menu = siteMenu(language);
  const href = localPath(language, path);
  const home = {
    name: messageOf(language, "archive.home"),
    href: localPath(language, "/"),
  };
  const above = menuPath(menu, href);
  const steps = [
    home,
    ...above.slice(0, -1).map((item) => ({
      name: item.label,
      href: item.href,
    })),
    { name: above[above.length - 1].label },
  ];
  return (
    <>
      <StructuredData data={trailData(steps)} />
      <SectionIndex menu={menu} href={href} home={home} />
    </>
  );
}
