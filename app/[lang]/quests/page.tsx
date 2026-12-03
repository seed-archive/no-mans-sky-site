import { SiteIndex } from "@/components/archive/SiteIndex";
import { QUESTS_PATH } from "@/lib/archive/guides";
import { questsIn } from "@/lib/archive/quests";
import { messageOf } from "@/lib/i18n/messages";
import {
  localMetadata,
  pageLanguage,
  requireTranslation,
} from "@/lib/i18n/page";

// The Quests section's own page, an index of the menu (the portal's
// docs/seo.md, "One menu, one kind of index page").

export async function generateMetadata() {
  const language = await pageLanguage();
  const quests = new Intl.ListFormat(language, {
    type: "unit",
    style: "short",
  }).format(questsIn(language).map((quest) => quest.title));
  return localMetadata(QUESTS_PATH, {
    title: messageOf(language, "meta.quests.title"),
    description: messageOf(language, "meta.quests.description", { quests }),
  });
}

export default async function QuestsPage() {
  const language = await requireTranslation(QUESTS_PATH);
  return <SiteIndex language={language} path={QUESTS_PATH} />;
}
