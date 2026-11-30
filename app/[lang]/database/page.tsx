import type { Metadata } from "next";

import { SiteIndex } from "@/components/archive/SiteIndex";
import { databasePath } from "@/lib/archive/paths";
import { messageOf, plainMessageOf } from "@/lib/i18n/messages";
import {
  localMetadata,
  pageLanguage,
  requireTranslation,
} from "@/lib/i18n/page";

// The Database's own page, an index of the menu (the portal's docs/seo.md, "One
// menu, one kind of index page"): every list, a sentence each.

export async function generateMetadata(): Promise<Metadata> {
  const language = await pageLanguage();
  return localMetadata(databasePath(), {
    title: messageOf(language, "meta.page", {
      title: messageOf(language, "archive.browse"),
    }),
    description: plainMessageOf(language, "menuLine.database"),
  });
}

export default async function DatabasePage() {
  const language = await requireTranslation(databasePath());
  return <SiteIndex language={language} path={databasePath()} />;
}
