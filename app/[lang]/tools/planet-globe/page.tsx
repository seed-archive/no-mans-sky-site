import { PlanetGlobe } from "@/components/archive/PlanetGlobe";
import { Trail } from "@/components/archive/Trail";
import { PageMessages } from "@/components/providers/PageMessages";
import { readContent } from "@/lib/archive/content";
import { readGlobePlanets } from "@/lib/archive/read/globe";
import { createArchiveClient } from "@/lib/db/supabase.server";
import { toolPath } from "@/lib/archive/paths";
import { toolTrail } from "@/lib/archive/trails";
import { messageMetadata, requireTranslation } from "@/lib/i18n/page";

const SLUG = "planet-globe";
const PATH = toolPath(SLUG);

export function generateMetadata() {
  return messageMetadata(PATH, SLUG);
}

export default async function PlanetGlobePage(props: {
  searchParams: Promise<{ planet?: string }>;
}) {
  const language = await requireTranslation(PATH);
  const { planet } = await props.searchParams;
  const supabase = await createArchiveClient();
  const planets = supabase ? await readGlobePlanets(supabase) : [];
  return (
    <PageMessages route={PATH}>
      <Trail steps={toolTrail(language, SLUG)} />
      <PlanetGlobe
        html={await readContent("planet-globe")}
        planets={planets}
        planet={planet ?? null}
      />
    </PageMessages>
  );
}
