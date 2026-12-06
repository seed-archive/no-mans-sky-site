import { flattenMessages } from "@seed-archive/ui/localization";
// The server entry of react-intl: its root entry is client code, whose
// `createIntl` a server component cannot call.
import { createIntl, type IntlShape } from "react-intl/server";

import de from "./de.json";
import en from "./en.json";
import es from "./es.json";
import ru from "./ru.json";
import type { Language } from "./languages";

// Labels of lib/i18n/<language>.json on the server, where no react-intl
// provider is: a page's title, its trail. Only server code imports this
// module, so the four files never reach a browser. One react-intl `createIntl`
// a language (the `site-code` rule), so the server formats a message as the
// browser's react-intl does: plurals, escaped apostrophes, tags.
const CATALOGUES = { en, ru, es, de };

const INTLS = new Map<Language, IntlShape>();

export function serverIntl(language: Language): IntlShape {
  let intl = INTLS.get(language);
  if (!intl) {
    intl = createIntl({
      locale: language,
      messages: flattenMessages(CATALOGUES[language]),
    });
    INTLS.set(language, intl);
  }
  return intl;
}

export function messageOf(
  language: Language,
  id: string,
  values?: Record<string, string>,
): string {
  return serverIntl(language).formatMessage({ id }, values);
}

// A menu `line` (with `<link>` and `<b>` tags) as plain text, for a page's
// description.
export function plainMessageOf(language: Language, id: string): string {
  const plain = (chunks: string[]) => chunks.join("");
  const parts = serverIntl(language).formatMessage(
    { id },
    { link: plain, b: plain },
  );
  return Array.isArray(parts) ? parts.join("") : String(parts);
}
