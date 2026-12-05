import { flattenMessages } from "@seed-archive/ui/localization";
import { IntlMessageFormat } from "intl-messageformat";
import { describe, expect, it } from "vitest";

import de from "../lib/i18n/de.json";
import en from "../lib/i18n/en.json";
import es from "../lib/i18n/es.json";
import ru from "../lib/i18n/ru.json";
import { messageOf, plainMessageOf } from "../lib/i18n/messages";

// The server formats every message through react-intl's `createIntl` (`serverIntl`), as the browser does: every
// message of every language must parse as ICU, and a plural or a tag prints formatted on the server too.

const MESSAGES = Object.entries({ en, ru, es, de }).flatMap(
  ([language, catalogue]) =>
    Object.entries(flattenMessages(catalogue)).map(([id, text]) => ({
      language,
      id,
      text,
    })),
);

describe("every message", () => {
  it.each(MESSAGES)("$language $id parses as ICU", ({ language, text }) => {
    const parse = () => new IntlMessageFormat(text, language);
    expect(parse).not.toThrow();
  });
});

describe("messageOf", () => {
  it.each([
    ["en", 1, "1 recipe"],
    ["en", 5, "5 recipes"],
    ["ru", 2, "2 рецепта"],
    ["ru", 5, "5 рецептов"],
  ] as const)("%s picks the plural form for %i", (language, count, shown) => {
    const text = messageOf(language, "recipes.count", { count: String(count) });
    expect(text).toEqual(shown);
  });

  it("formats a message that holds no value", () => {
    const text = messageOf("en", "archive.crafting.oneOf");
    expect(text).toEqual("One of");
  });
});

describe("plainMessageOf", () => {
  it("drops the tags of a menu line and keeps their words", () => {
    const line = plainMessageOf("en", "menuLine.database");
    expect(line).toEqual(
      "Every find the guides lead to, with the star systems, planets, and galaxies that hold it.",
    );
  });
});
