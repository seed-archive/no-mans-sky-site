import { describe, expect, it } from "vitest";

import nextConfig from "../next.config";

// Old guide addresses inside the section, without a language. Where a group and
// a guide share a word, the short path stays the group's page, except Galaxies,
// whose old path goes to the guide (seed-archive/seed-archive#94).
async function sectionRedirects() {
  const list = await nextConfig.redirects!();
  return list.filter((one) => one.basePath !== false);
}

describe("old guide addresses", () => {
  it("leads the old Galaxies path to the Galaxies guide", async () => {
    const list = await sectionRedirects();
    const galaxies = list.filter((one) => one.source === "/guides/galaxies");
    expect(galaxies).toHaveLength(1);
    expect(galaxies[0].destination).toEqual("/en/guides/galaxies/galaxies");
  });

  it("keeps the old Systems path on the group's page", async () => {
    const list = await sectionRedirects();
    const systems = list.filter((one) => one.source === "/guides/systems");
    expect(systems).toHaveLength(0);
  });

  it("keeps the Galaxies group's page at its address with a language", async () => {
    const list = await sectionRedirects();
    const index = list.filter((one) => one.source === "/en/guides/galaxies");
    expect(index).toHaveLength(0);
  });
});
