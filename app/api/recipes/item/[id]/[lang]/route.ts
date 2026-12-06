import { itemIds, itemSlice } from "@/lib/crafting";
import { isLanguage, LANGUAGES } from "@/lib/i18n/languages";

// An item card's slice of the recipe book in a language: the item's whole tree,
// its first `CARD_ROWS` makers and users, and `more` with the counts left (the
// portal's docs/crafting.md, The data). A static file for every item and
// language, built with the site and served by the CDN.

export const dynamic = "force-static";
// An address no file has reaches the handler, which answers 404: with
// `dynamicParams = false` Next.js answered it with a 308 to a page path (#186).
export const dynamicParams = true;

export function generateStaticParams() {
  return itemIds().flatMap((id) => LANGUAGES.map((lang) => ({ id, lang })));
}

export async function GET(
  _request: Request,
  context: RouteContext<"/api/recipes/item/[id]/[lang]">,
) {
  const { id, lang } = await context.params;
  if (!itemIds().includes(id) || !isLanguage(lang)) {
    return new Response(null, { status: 404 });
  }
  return Response.json(itemSlice(lang, id));
}
