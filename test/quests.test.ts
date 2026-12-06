import { describe, expect, it, vi } from "vitest";

// The quests read the guides' data, which builds recipe slices on the server;
// Next.js resolves `server-only` itself, so a test in Node stands it in.
vi.mock("server-only", () => ({}));
import { questOf, questsIn } from "../lib/archive/quests";
import type { Language } from "../lib/i18n/languages";

// A quest's title is the game's own name of the mission, from the game's
// tables of each language (lib/i18n/statistics/game/<language>.json).
const QUEST = "a-trace-of-metal";
const TITLES: [Language, string][] = [
  ["en", "A Trace of Metal"],
  ["ru", "Следы металла"],
  ["es", "Una huella de metal"],
  ["de", "Eine Spur von Metall"],
];

describe("a quest in the page's language", () => {
  it.each(TITLES)("reads its title in %s", (language, title) => {
    const quest = questOf(QUEST, language);
    expect(quest?.title).toBe(title);
  });

  it.each(TITLES)("lists it in %s", (language, title) => {
    const titles = questsIn(language).map((quest) => quest.title);
    expect(titles).toContain(title);
  });

  it("knows no quest that is a guide", () => {
    const guide = questOf("multitool-classes", "ru");
    expect(guide).toBeUndefined();
  });
});
