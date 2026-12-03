import data from "@/lib/archive/statistics.json";
import { pageTopic, type Topic } from "@/lib/archive/statistics";
import type { Language } from "@/lib/i18n/languages";

// The pages of the Quests section, in order. The No Man's Sky generator writes them
// into statistics.json beside the guides and lists them under `quests`, off the
// guides menu and their trail, so a quest is read and drawn as a guide is.
// In English, for the routes and the sitemap; a page reads them in its own
// language with `questsIn` and `questOf`.
export const QUESTS: Topic[] = data.quests.map((slug) => pageTopic(slug));

export function questsIn(language: Language): Topic[] {
  return data.quests.map((slug) => pageTopic(slug, language));
}

export function questOf(slug: string, language: Language) {
  return data.quests.includes(slug) ? pageTopic(slug, language) : undefined;
}
