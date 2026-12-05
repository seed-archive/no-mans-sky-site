import { LuckCalculator } from "@/components/archive/LuckCalculator";
import { Trail } from "@/components/archive/Trail";
import { PageMessages } from "@/components/providers/PageMessages";
import { readContent } from "@/lib/archive/content";
import { luckItemOf } from "@/lib/archive/luck-link";
import { toolPath } from "@/lib/archive/paths";
import { toolTrail } from "@/lib/archive/trails";
import { messageMetadata, requireTranslation } from "@/lib/i18n/page";

const SLUG = "how-lucky-am-i";
const PATH = toolPath(SLUG);

export function generateMetadata() {
  return messageMetadata(PATH, SLUG);
}

export default async function HowLuckyPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const language = await requireTranslation(PATH);
  const query = await props.searchParams;
  return (
    <PageMessages route={PATH}>
      <Trail steps={toolTrail(language, SLUG)} />
      <LuckCalculator
        html={await readContent("how-lucky-am-i")}
        tab={typeof query.tab === "string" ? query.tab : undefined}
        item={luckItemOf(query)}
      />
    </PageMessages>
  );
}
