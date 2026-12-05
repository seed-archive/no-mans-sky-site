import { describe, expect, it } from "vitest";

import menu from "../lib/archive/statistics-menu.json";
import { TOOL_GROUPS } from "../lib/archive/tools";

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

  it("are unique across the tools' groups", () => {
    const slugs = TOOL_GROUPS.flatMap((group) =>
      group.tools.map((tool) => tool.slug),
    );
    expect(repeated(slugs)).toEqual([]);
  });
});
