import type { MenuItem } from "@seed-archive/ui/menu";
import { describe, expect, it, vi } from "vitest";

// The menu is built on the server; Next.js resolves `server-only` itself, so a test in Node stands it in.
vi.mock("server-only", () => ({}));
import data from "../lib/archive/statistics.json";
import menu from "../lib/archive/statistics-menu.json";
import { PAGE_KINDS } from "../lib/archive/kinds";
import { siteMenu } from "../lib/archive/menu";
import { TOOLS } from "../lib/archive/tools";

// A group is a divider only, so a page's address is its section and its slug alone (/guides/<slug>, /tools/<slug>):
// two pages of one section with the same slug, in two groups, would share one address.
function repeated(slugs: string[]) {
  return slugs.filter((slug, at) => slugs.indexOf(slug) !== at);
}

describe("page slugs within a section", () => {
  it("are unique across the guides' groups", () => {
    const slugs = menu.flatMap((group) => group.pages.map((page) => page.slug));
    expect(repeated(slugs)).toEqual([]);
  });

  it("are unique among the tools", () => {
    const slugs = TOOLS.map((tool) => tool.slug);
    expect(repeated(slugs)).toEqual([]);
  });
});

// Groups by meaning, all or none (the portal's docs/seo.md): a section split into groups puts every page in a group,
// with at least two groups and none of one page; the Database is never split.
const SECTIONS = siteMenu("en");

function pagesOf(section: MenuItem) {
  return [
    ...(section.children ?? []),
    ...(section.groups ?? []).flatMap((group) => group.children),
  ];
}

describe.each(SECTIONS.map((section) => ({ label: section.label, section })))(
  "$label",
  ({ section }) => {
    const groups = section.groups ?? [];

    it("groups all of its pages or none", () => {
      const loose = groups.length ? (section.children ?? []).length : 0;
      expect(loose).toEqual(0);
    });

    it("has no lone group and no group of one page", () => {
      const sizes = groups.map((group) => group.children.length);
      expect(groups.length === 1).toBe(false);
      expect(sizes.filter((size) => size < 2)).toEqual([]);
    });
  },
);

it("keeps the Database one list", () => {
  const groups = SECTIONS[0].groups ?? [];
  expect(groups).toEqual([]);
});

// Every page of a section stands in its menu once: a page the generator adds and no group names would vanish.
function hrefsOf(label: string) {
  const section = SECTIONS.find((one) => one.label === label)!;
  return pagesOf(section).map((page) => page.href.split("/").at(-1));
}

describe("every page in the menu", () => {
  it("lists every quest once", () => {
    const listed = hrefsOf("Quests");
    expect([...listed].sort()).toEqual([...data.quests].sort());
  });

  it("lists every list of the Database once", () => {
    const listed = hrefsOf(SECTIONS[0].label);
    expect([...listed].sort()).toEqual([...PAGE_KINDS].sort());
  });

  it("lists every tool once", () => {
    const listed = hrefsOf("Tools");
    expect(listed).toEqual(TOOLS.map((tool) => tool.slug));
  });
});
