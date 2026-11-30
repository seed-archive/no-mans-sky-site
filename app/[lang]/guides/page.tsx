import { SiteIndex } from "@/components/archive/SiteIndex";
import { messageOf } from "@/lib/i18n/messages";
import {
  localMetadata,
  pageLanguage,
  requireTranslation,
} from "@/lib/i18n/page";

// The guides' own page, an index of the menu (the portal's docs/seo.md, "One
// menu, one kind of index page"): each group, its sentence and its guides.

const PATH = "/guides";

export async function generateMetadata() {
  const language = await pageLanguage();
  return localMetadata(PATH, {
    title: messageOf(language, "guidesPage.title"),
    description: messageOf(language, "guidesPage.description"),
  });
}

export default async function GuidesPage() {
  const language = await requireTranslation(PATH);
  return <SiteIndex language={language} path={PATH} />;
}
