import type { Metadata } from "next";

import { SiteIndex } from "@/components/archive/SiteIndex";
import { toolGroupPath } from "@/lib/archive/paths";
import { TOOL_GROUPS, type ToolGroupSlug } from "@/lib/archive/tools";
import { messageOf, plainMessageOf } from "@/lib/i18n/messages";
import {
  localMetadata,
  pageLanguage,
  requireTranslation,
} from "@/lib/i18n/page";

// A tool group's own page, /tools/<group>, an index of the menu (the portal's
// docs/seo.md, "One menu, one kind of index page"). Each group's static folder
// renders it.

export async function toolGroupMetadata(
  slug: ToolGroupSlug,
): Promise<Metadata> {
  const language = await pageLanguage();
  const group = TOOL_GROUPS.find((one) => one.slug === slug)!;
  return localMetadata(toolGroupPath(slug), {
    title: messageOf(language, "meta.page", {
      title: messageOf(language, group.id),
    }),
    description: plainMessageOf(language, `menuLine.toolGroup.${slug}`),
  });
}

export async function ToolGroupPage(props: { slug: ToolGroupSlug }) {
  const { slug } = props;
  const language = await requireTranslation(toolGroupPath(slug));
  return <SiteIndex language={language} path={toolGroupPath(slug)} />;
}
