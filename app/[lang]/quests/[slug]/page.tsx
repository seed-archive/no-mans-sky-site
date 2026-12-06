import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TopicScreen } from "@/components/archive/StatisticsScreen";
import { StructuredData } from "@/components/archive/StructuredData";
import { Trail } from "@/components/archive/Trail";
import { PageMessages } from "@/components/providers/PageMessages";
import { readContent } from "@/lib/archive/content";
import { QUESTS_PATH, questPath } from "@/lib/archive/guides";
import { QUESTS, questOf } from "@/lib/archive/quests";
import { fillStatistics, tablesOf } from "@/lib/archive/statistics";
import { chartsOf } from "@/lib/archive/statistics-charts";
import { articleData } from "@/lib/archive/trail";
import { messageOf } from "@/lib/i18n/messages";
import {
  localHref,
  localMetadata,
  pageLanguage,
  requireTranslation,
} from "@/lib/i18n/page";

// One page of the Quests section, drawn as a guide is: its Markdown with the
// `{{name}}` numbers and `<!-- widget:KEY -->` tables of its page in
// statistics.json.

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return QUESTS.map((quest) => ({ slug: quest.slug }));
}

// The pages of the section that are no quest: their title stays the plain
// "<title> in No Man's Sky". A quest's title says what players search a quest
// for and its page answers, how it starts, its steps and its rewards
// (docs/seo.md, the message `archive.questTitle`).
const PLAIN_TITLES = new Set(["puzzles", "expeditions"]);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const language = await pageLanguage();
  const quest = questOf((await props.params).slug, language);
  return quest
    ? localMetadata(questPath(quest.slug), {
        title: messageOf(language, "meta.page", {
          title: messageOf(
            language,
            PLAIN_TITLES.has(quest.slug)
              ? "archive.guideTitle"
              : "archive.questTitle",
            { title: quest.title },
          ),
        }),
        description: quest.fact,
      })
    : {};
}

export default async function QuestPage(props: Props) {
  const { slug } = await props.params;
  const path = questPath(slug);
  const language = await requireTranslation(path);
  const quest = questOf(slug, language);
  if (!quest) {
    notFound();
  }
  const trail = [
    { name: messageOf(language, "archive.home"), href: "/" },
    { name: messageOf(language, "archive.quests"), href: QUESTS_PATH },
    { name: quest.title },
  ];
  const html = await readContent(`quests/${quest.slug}`);
  return (
    <PageMessages route="/quests/[slug]">
      <StructuredData
        data={articleData(quest.title, quest.fact, await localHref(path))}
      />
      <Trail steps={trail} />
      <TopicScreen
        html={fillStatistics(html, quest.slug, language)}
        tables={tablesOf(quest.slug, language)}
        charts={chartsOf(quest.slug, language)}
      />
    </PageMessages>
  );
}
