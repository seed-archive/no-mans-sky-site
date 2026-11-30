import { SiteIndex } from "@/components/archive/SiteIndex";
import { TOOLS_PATH } from "@/lib/archive/paths";
import { messageMetadata, requireTranslation } from "@/lib/i18n/page";

// The tools' own page, an index of the menu (the portal's docs/seo.md, "One
// menu, one kind of index page"): each group, its sentence and its tools.

export function generateMetadata() {
  return messageMetadata(TOOLS_PATH, "tools");
}

export default async function ToolsPage() {
  const language = await requireTranslation(TOOLS_PATH);
  return <SiteIndex language={language} path={TOOLS_PATH} />;
}
