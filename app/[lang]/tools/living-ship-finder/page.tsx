import { LivingShipFinder } from "@/components/archive/LivingShipFinder";
import { Trail } from "@/components/archive/Trail";
import { PageMessages } from "@/components/providers/PageMessages";
import { readContent } from "@/lib/archive/content";
import { toolPath } from "@/lib/archive/paths";
import { toolTrail } from "@/lib/archive/trails";
import { messageMetadata, requireTranslation } from "@/lib/i18n/page";

const SLUG = "living-ship-finder";
const PATH = toolPath(SLUG);

export function generateMetadata() {
  return messageMetadata(PATH, SLUG);
}

export default async function LivingShipFinderPage() {
  const language = await requireTranslation(PATH);
  return (
    <PageMessages route={PATH}>
      <Trail steps={toolTrail(language, SLUG)} />
      <LivingShipFinder html={await readContent("living-ship-finder")} />
    </PageMessages>
  );
}
