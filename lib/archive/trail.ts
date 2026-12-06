import { siteUrl as base } from "@/lib/site";

export type PageStep = { name: string; href?: string };

// The steps of a trail as a search engine reads them.
export function trailData(steps: PageStep[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.name,
      ...(step.href ? { item: `${base()}${step.href}` } : {}),
    })),
  };
}

// An article on a page of the site, as a search engine reads it.
export function articleData(title: string, description: string, href: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: `${base()}${href}`,
    isPartOf: { "@type": "WebSite", name: "Seed Archive", url: base() },
  };
}
