import { IntlMessageFormat } from "intl-messageformat";
import type { Book } from "@seed-archive/ui/crafting";

import { itemNumbers, itemTables } from "@/lib/archive/item-tables";
import {
  printCell,
  printValue,
  shownNumber,
  type ItemPart,
  type NumberStyle,
  type RawTable,
  type Value,
} from "@/lib/archive/statistics-format";
import data from "@/lib/archive/statistics.json";
import messagesDe from "@/lib/i18n/de.json";
import messagesEn from "@/lib/i18n/en.json";
import messagesEs from "@/lib/i18n/es.json";
import messagesRu from "@/lib/i18n/ru.json";
import type { Language } from "@/lib/i18n/languages";
import { catalogueOf, recipeTexts, resolved } from "@/lib/i18n/statistics";
import type { DishCard } from "@/components/archive/DishList";
import type { LoopGroup } from "@/components/archive/LoopList";
import type { TreeNode } from "@/components/archive/LoopList/loop";
import { itemsSlice, STORED, treeSlice } from "@/lib/crafting";

// Every item a loop's trees name, by its id in the recipe book.
function loopItems(groups: LoopGroup[]): string[] {
  const walk = (node: TreeNode): string[] => [
    node.item[3],
    ...node.parts.flatMap(walk),
  ];
  return [
    ...new Set(
      groups.flatMap((group) =>
        group.variants.flatMap((variant) => walk(variant.tree)),
      ),
    ),
  ];
}

// Each dish named by a table, in the page's language, with what it raises; the
// page draws its whole recipe from the book.
function dishCards(ids: string[], names: Record<string, string>): DishCard[] {
  return ids.flatMap((id) => {
    const item = STORED[id];
    return item
      ? [
          {
            id,
            name: names[id] ?? item.name,
            caption: item.food ? `${item.food.stat} ${item.food.bonus}` : "",
          },
        ]
      : [];
  });
}

// A table as the page prints it.
export type StatTable = {
  head: string[];
  rows: string[][];
  note: string;
  marks?: [number, number][][];
  // One cell of each row's figure drawn apart, such as a weapon's.
  accents?: [number, number][];
  upright?: boolean;
  // How many columns from the start hold words.
  text?: number;
  // Each row's tile in the page's sprite, or null for a row with no picture.
  icons?: (number | null)[];
  // The sprite: a grid of square tiles, `columns` to a row.
  sprite?: { src: string; columns: number };
  // Columns that hold items, each with its own picture (`RawTable.items`).
  items?: (ItemPart[] | null)[][];
  // Refiner loops drawn as recipe trees, one group a circle (`components/archive/LoopList`).
  trees?: LoopGroup[];
  // Dishes drawn with their whole recipe, built here from `recipes.json`.
  dishes?: DishCard[];
  // The slice of the recipe book a table of trees reads, in the page's
  // language: the dishes' whole trees, a loop's items.
  book?: Book;
};

export type Topic = { slug: string; title: string; fact: string };

type Page = {
  title: string;
  fact: Value;
  numbers: Record<string, Value>;
  tables: Record<string, RawTable>;
};

// How numbers print in each language: its locale and its words around a number.
const NUMBERS: Record<Language, NumberStyle> = {
  en: { locale: "en", words: messagesEn.numbers },
  ru: { locale: "ru", words: messagesRu.numbers },
  es: { locale: "es", words: messagesEs.numbers },
  de: { locale: "de", words: messagesDe.numbers },
};

// The file holds keys; its pages are read in a language through that
// language's catalogue (lib/i18n/statistics.ts), once a language.
const PAGES = new Map<Language, Record<string, Page>>();

function pagesIn(language: Language) {
  let pages = PAGES.get(language);
  if (!pages) {
    pages = resolved(data.pages, catalogueOf(language)) as unknown as Record<
      string,
      Page
    >;
    PAGES.set(language, pages);
  }
  return pages;
}

// A page of the file by its slug: its title and its fact.
export function pageTopic(slug: string, language: Language = "en"): Topic {
  const page = pagesIn(language)[slug];
  return {
    slug,
    title: page.title,
    fact: printValue(page.fact, NUMBERS[language]),
  };
}

// The guides in reading order, in English: their slugs for the routes and the
// sitemap; a page lists them in its own language with `topicsIn`.
export const TOPICS: Topic[] = data.order.map((slug) => pageTopic(slug));

export function topicsIn(language: Language): Topic[] {
  return data.order.map((slug) => pageTopic(slug, language));
}

export function topicOf(slug: string, language: Language = "en") {
  return data.order.includes(slug) ? pageTopic(slug, language) : undefined;
}

function printed(table: RawTable, language: Language): StatTable {
  const style = NUMBERS[language];
  const {
    head,
    kinds,
    rows,
    note,
    marks,
    accents,
    upright,
    text,
    icons,
    sprite,
    items,
    trees,
    dishes,
  } = table;
  return {
    head,
    note,
    rows: rows.map((row) =>
      row.map((cell, at) => printCell(cell, kinds?.[at] ?? "text", style)),
    ),
    ...(marks ? { marks } : {}),
    ...(accents ? { accents } : {}),
    ...(upright ? { upright } : {}),
    ...(text ? { text } : {}),
    ...(icons && sprite ? { icons, sprite } : {}),
    ...(items && sprite ? { items, sprite } : {}),
    ...(trees && sprite ? { trees, sprite } : {}),
    ...(dishes
      ? { dishes: dishCards(dishes, recipeTexts(language).names) }
      : {}),
    ...(dishes ? { book: treeSlice(language, dishes) } : {}),
    ...(trees ? { book: itemsSlice(language, loopItems(trees)) } : {}),
  };
}

export function tablesOf(slug: string, language: Language = "en") {
  const tables = Object.entries(pagesIn(language)[slug].tables).map(
    ([name, table]) => [name, printed(table, language)] as const,
  );
  return { ...Object.fromEntries(tables), ...itemTables(slug, language) };
}

// The numbers of a table, for a chart.
export function rawTableOf(
  slug: string,
  name: string,
  language: Language = "en",
) {
  return pagesIn(language)[slug].tables[name];
}

function printedNumbers(slug: string, language: Language) {
  const page = pagesIn(language)[slug];
  const numbers = (page?.numbers ?? data.numbers) as Record<string, Value>;
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(numbers)) {
    out[name] =
      typeof value === "string"
        ? writtenShare(value, language)
        : printValue(value, NUMBERS[language]);
  }
  return page ? { ...out, ...itemNumbers(slug, language) } : out;
}

// A share the generator wrote as text, "6.3%" or "-15%".
const WRITTEN_SHARE = /^([+-]?)(\d+(?:\.\d+)?)%$/;

// A value of a page's numbers written as text. Words are a key of the
// catalogue, already resolved in the page's language; a share alone prints in
// the language's own form.
function writtenShare(text: string, language: Language) {
  const share = text.match(WRITTEN_SHARE);
  if (language === "en" || !share) {
    return text;
  }
  const digits = share[2].split(".")[1]?.length ?? 0;
  const printed = new Intl.NumberFormat(NUMBERS[language].locale, {
    style: "percent",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number(share[2]) / 100);
  return `${share[1]}${printed}`;
}

// The bare numbers of a page, for the word beside a number in its language.
function rawNumbers(slug: string, language: Language) {
  const page = pagesIn(language)[slug];
  const numbers = (page?.numbers ?? data.numbers) as Record<string, Value>;
  const out: Record<string, number> = {};
  for (const [name, value] of Object.entries(numbers)) {
    if (typeof value === "object" && "k" in value) {
      out[name] = shownNumber(value);
    } else if (typeof value === "string" && /^\d+$/.test(value)) {
      out[name] = Number(value);
    }
  }
  return out;
}

// `{{name}}`, or `{{name, plural, one {# system} other {# systems}}}` where a
// word beside the number takes its form in the page's language (the shared
// site-code.md: only the marked expression goes through ICU).
const NUMBER = /\{\{(\w+)((?:,(?:[^{}]|\{[^{}]*\})*)?)\}\}/g;

// Writes the numbers into the rendered text; a name it does not know stays
// visible, so a typo in a page shows.
export function fillStatistics(
  html: string,
  slug: string,
  language: Language = "en",
) {
  const values = printedNumbers(slug, language);
  const raw = rawNumbers(slug, language);
  return html.replace(NUMBER, (found, name: string, rule: string) => {
    if (!rule) {
      return name in values ? values[name] : found;
    }
    if (!(name in raw)) {
      return found;
    }
    // `#` would print the raw number; the page prints it as the site rounds it.
    const shown = rule.replace(/#/g, "{shown}");
    return String(
      new IntlMessageFormat(`{${name}${shown}}`, language).format({
        [name]: raw[name],
        shown: values[name],
      }),
    );
  });
}
