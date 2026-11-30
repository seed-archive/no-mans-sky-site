import { IntlMessageFormat } from "intl-messageformat";
import { describe, expect, it } from "vitest";

import { LANGUAGES } from "../lib/i18n/languages";
import { pageLineOf } from "../lib/i18n/messages";

// A title and a fact that hold every mark ICU reads as syntax, and `#`, which a
// plural reads.
const TITLE = "Pirates' {Guide} #1 <b>";
const FACT = "Pay {0} or 'nothing', # for <link>a hundred</link>.";

// The line drawn as the shared index draws it: `<link>` round the words that
// lead to the page.
function drawn(line: string, language: string) {
  const parts = new IntlMessageFormat(line, language).format<string>({
    link: (chunks: string[]) => `[${chunks.join("")}]`,
  });
  return Array.isArray(parts) ? parts.join("") : String(parts);
}

describe.each(LANGUAGES)("a guide's index line in %s", (language) => {
  it("holds the title as the link and the fact, both as written", () => {
    const line = pageLineOf(language, TITLE, FACT);
    const text = drawn(line, language);
    expect(text).toEqual(`[${TITLE}]: ${FACT}`);
  });
});
