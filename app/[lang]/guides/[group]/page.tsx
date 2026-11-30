import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteIndex } from "@/components/archive/SiteIndex";
import statisticsMenu from "@/lib/archive/statistics-menu.json";
import { groupPath } from "@/lib/archive/guides";
import { messageOf } from "@/lib/i18n/messages";
import {
  localMetadata,
  pageLanguage,
  requireTranslation,
} from "@/lib/i18n/page";
import { menuText } from "@/lib/i18n/statistics";

// A group's own page, an index of the menu (the portal's docs/seo.md, "One
// menu, one kind of index page"). It stands outside the trail of the guides,
// which goes from the last guide of a group straight to the first of the next.

type Props = { params: Promise<{ group: string }> };

export const dynamicParams = false;

const groupOf = (slug: string) =>
  statisticsMenu.find((one) => one.slug === slug);

export function generateStaticParams() {
  return statisticsMenu.map((group) => ({ group: group.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const group = groupOf((await props.params).group);
  if (!group) {
    return {};
  }
  const language = await pageLanguage();
  const title = menuText(language, group.title);
  const pages = new Intl.ListFormat(language).format(
    group.pages.map((page) => menuText(language, page.title).toLowerCase()),
  );
  return localMetadata(groupPath(group.slug), {
    title: messageOf(language, "meta.page", {
      title: messageOf(language, "archive.groupTitle", { title }),
    }),
    description: messageOf(language, "archive.groupDescription", {
      title,
      pages,
    }),
  });
}

export default async function GroupPage(props: Props) {
  const group = groupOf((await props.params).group);
  if (!group) {
    notFound();
  }
  const language = await requireTranslation(groupPath(group.slug));
  return <SiteIndex language={language} path={groupPath(group.slug)} />;
}
