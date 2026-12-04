import { RecipeBook } from "@/components/archive/RecipeBook";
import { Trail } from "@/components/archive/Trail";
import { readContent } from "@/lib/archive/content";
import { toolPath } from "@/lib/archive/paths";
import { toolTrail } from "@/lib/archive/trails";
import { messageMetadata, requireTranslation } from "@/lib/i18n/page";
import { recipeTexts } from "@/lib/i18n/statistics";

const SLUG = "crafting-recipes";
const PATH = toolPath(SLUG);

export function generateMetadata() {
  return messageMetadata(PATH, SLUG);
}

export default async function CraftingRecipesPage() {
  const language = await requireTranslation(PATH);
  return (
    <>
      <Trail steps={toolTrail(language, SLUG)} />
      <RecipeBook
        html={await readContent("crafting-recipes")}
        stations={["refiner", "crafting"]}
        texts={recipeTexts(language)}
      />
    </>
  );
}
