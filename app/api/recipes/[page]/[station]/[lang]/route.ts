import { benchSlice, stationParams } from "@/lib/crafting";
import {
  benchNamed,
  RECIPE_PAGES,
  type RecipePage,
} from "@/lib/archive/recipe-book";
import { isLanguage, LANGUAGES } from "@/lib/i18n/languages";

// A bench's slice of the recipe book in a language: the bench's recipes and the
// items and sheet they name (the portal's docs/crafting.md, The data). A static
// file for every page, bench and language, built with the site and served by
// the CDN.

export const dynamic = "force-static";
// An address no file has reaches the handler, which answers 404: with
// `dynamicParams = false` Next.js answered it with a 308 to a page path (#186).
export const dynamicParams = true;

export function generateStaticParams() {
  return stationParams().flatMap((params) =>
    LANGUAGES.map((lang) => ({ ...params, lang })),
  );
}

export async function GET(
  _request: Request,
  context: RouteContext<"/api/recipes/[page]/[station]/[lang]">,
) {
  const { page, station, lang } = await context.params;
  const bench =
    page in RECIPE_PAGES
      ? benchNamed(RECIPE_PAGES[page as RecipePage], station)
      : null;
  if (!bench || !isLanguage(lang)) {
    return new Response(null, { status: 404 });
  }
  return Response.json(benchSlice(lang, bench));
}
