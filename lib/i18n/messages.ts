import { IntlMessageFormat } from "intl-messageformat";

import de from "./de.json";
import en from "./en.json";
import es from "./es.json";
import ru from "./ru.json";
import type { Language } from "./languages";

// A label of lib/i18n/<language>.json on the server, where no react-intl
// provider is: a page's title, its trail. Only server code imports this
// module, so the four files never reach a browser.
type Nested = { [key: string]: string | Nested };
const MESSAGES: Record<Language, Nested> = { en, ru, es, de };

export function messageOf(
  language: Language,
  id: string,
  values?: Record<string, string>,
): string {
  const found = id
    .split(".")
    .reduce<string | Nested | undefined>(
      (node, part) =>
        node && typeof node === "object" ? node[part] : undefined,
      MESSAGES[language],
    );
  const text = typeof found === "string" ? found : id;
  return values
    ? String(new IntlMessageFormat(text, language).format(values))
    : text;
}

// A text put into a message as it is: ICU reads `'`, braces and `<` as syntax.
function literal(text: string) {
  return text.replace(/'/g, "''").replace(/[{}<>]/g, (mark) => `'${mark}'`);
}

// A guide's or a quest's menu `line`, as a message: the shape `menuLine.page`
// (`<link>{title}</link>: {fact}`) with the page's title and fact put in as
// they are.
export function pageLineOf(
  language: Language,
  title: string,
  fact: string,
): string {
  const parts = new IntlMessageFormat(
    messageOf(language, "menuLine.page"),
    language,
  ).format<string>({
    title: literal(title),
    fact: literal(fact),
    link: (chunks: string[]) => `<link>${chunks.join("")}</link>`,
  });
  return Array.isArray(parts) ? parts.join("") : String(parts);
}

// A menu `line` (with `<link>` and `<b>` tags) as plain text, for a page's
// description.
export function plainMessageOf(language: Language, id: string): string {
  const plain = (chunks: string[]) => chunks.join("");
  const parts = new IntlMessageFormat(
    messageOf(language, id),
    language,
  ).format<string>({ link: plain, b: plain });
  return Array.isArray(parts) ? parts.join("") : String(parts);
}
