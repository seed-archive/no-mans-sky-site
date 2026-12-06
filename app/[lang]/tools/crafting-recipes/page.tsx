import { RecipeBook } from "@/components/archive/RecipeBook";
import { Trail } from "@/components/archive/Trail";
import { PageMessages } from "@/components/providers/PageMessages";
import { readContent } from "@/lib/archive/content";
import { toolPath } from "@/lib/archive/paths";
import { toolTrail } from "@/lib/archive/trails";
import { messageMetadata, requireTranslation } from "@/lib/i18n/page";
import { RECIPE_PAGES } from "@/lib/archive/recipe-book";
import { benchSlice } from "@/lib/crafting";

const SLUG = "crafting-recipes";
const PATH = toolPath(SLUG);

export function generateMetadata() {
  return messageMetadata(PATH, SLUG);
}

export default async function CraftingRecipesPage() {
  const language = await requireTranslation(PATH);
  return (
    <PageMessages route={PATH}>
      <Trail steps={toolTrail(language, SLUG)} />
      <RecipeBook
        html={await readContent("crafting-recipes")}
        page={SLUG}
        first={benchSlice(language, RECIPE_PAGES[SLUG][0])}
      />
    </PageMessages>
  );
}
