import { IntlMessageFormat } from "intl-messageformat";
import { describe, expect, it } from "vitest";

import messagesDe from "../lib/i18n/de.json";
import messagesRu from "../lib/i18n/ru.json";
import { LANGUAGES } from "../lib/i18n/languages";
import { catalogueOf } from "../lib/i18n/statistics";
import { printValue, type Kind } from "../lib/archive/statistics-format";

// Intl puts a no-break space (and in Russian a narrow one) between groups.
const plain = (text: string) => text.replace(/[  ]/g, " ");

const RU = { locale: "ru", words: messagesRu.numbers };
const DE = { locale: "de", words: messagesDe.numbers };

const PLANETS_RU =
  "{0, plural, one {# планета} few {# планеты} many {# планет} other {# планеты}}";
const PLANETS_DE = "{0, plural, one {# Planet} other {# Planeten}}";

const planets = (template: string, k: Kind, v: number) => ({
  t: template,
  v: [{ k, v }],
});

describe("a word beside a number in a catalogue template", () => {
  // Russian takes three forms by the last digits (one: 21, few: 22, many: 25).
  it.each([
    [21, "21 планета"],
    [22, "22 планеты"],
    [25, "25 планет"],
    [11, "11 планет"],
  ])("takes its Russian form for %i", (count, text) => {
    const printed = printValue(planets(PLANETS_RU, "count", count), RU);
    expect(plain(printed)).toBe(text);
  });

  it.each([
    [1, "1 Planet"],
    [5, "5 Planeten"],
  ])("takes its German form for %i", (count, text) => {
    const printed = printValue(planets(PLANETS_DE, "count", count), DE);
    expect(printed).toBe(text);
  });

  // "about" prints 1021 as about 1 000: the word follows the number the reader
  // sees, not the one counted.
  it("follows the rounded number of an about", () => {
    const printed = printValue(planets(PLANETS_RU, "about", 1021), RU);
    expect(plain(printed)).toBe("около 1 000 планет");
  });

  it("keeps a plain hole as it was", () => {
    const printed = printValue({
      t: "{0} to {1}",
      v: [
        { k: "count", v: 3 },
        { k: "count", v: 12 },
      ],
    });
    expect(printed).toBe("3 to 12");
  });
});

describe("the catalogue's plurals", () => {
  it.each(LANGUAGES)("parse in %s", (language) => {
    const plurals = Object.values(catalogueOf(language)).filter((text) =>
      text.includes(", plural,"),
    );
    for (const text of plurals) {
      expect(() => new IntlMessageFormat(text, language)).not.toThrow();
    }
  });
});
