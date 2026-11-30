# Recipes: the three recipe pages and the trees of the Crafting guides

What a player does here: finds what the refiners, the Nutrient Processor and crafting by hand make from what he holds,
or what an item needs down to what he gathers.

## Pages

| Address | Station | Component |
|---|---|---|
| `/tools/recipes/refiner-recipes` | the refiners | `components/archive/RecipeBook` with `station="refiner"` |
| `/tools/recipes/cooking-recipes` | the Nutrient Processor | the same, `station="cooking"` |
| `/tools/recipes/crafting-recipes` | crafting by hand | the same, `station="crafting"` |
| `/tools/recipes` | the group page that lists the three | `ToolGroupPage` |

Each page is static: the server renders the Markdown of `content/<language>/<station>-recipes.md` and the search
without an address; the browser reads the address and draws the search again.

## Data

- `lib/archive/recipes.json` is written by the No Man's Sky generator and never edited by hand. It holds `items` (each
  item's name, subtitle, description, sell value, tile, a dish's bonus, and whether it is gathered) and one list a
  station of compact rows `[result, amount, ingredients, seconds, expedition]`.
- `lib/crafting.ts` turns it, in the browser, into the shared `Book` of `@seed-archive/ui/crafting` (`bookOf`). The
  book holds every recipe of the three stations, so a tree and a card cross the stations:
  - a refiner recipe's station is the smallest refiner it fits, by its count of ingredients (`REFINERS`: Portable 1,
    Medium 2, Large 3); the others are `cooking` and `crafting`; their names come from the messages
    `recipes.station*`;
  - an expedition-only craft carries `unlock: ["expedition-<n>"]`, drawn as the recipe's needs note
    (`archive.crafting.needs`, `recipes.expedition`);
  - recipes stand in the order refiner, Nutrient Processor, by hand, and every expedition-only craft after the
    others; a tree takes an item's first recipe, so it takes one a player can learn;
  - an item's name, subtitle and description are the game's own in the page's language: `recipeTexts(language)`
    (`lib/i18n/statistics.ts`) reads the keys `recipes.<id>`, `recipe-subtitles.<id>` and `recipe-descriptions.<id>`
    of the language's catalogue (`lib/i18n/statistics/game/<language>.json`, written by the No Man's Sky generator
    from the game's tables by each text's own id) on the server, and the page passes them to `Crafting` as
    `RecipeTexts`; a text missing there, and every text in English, comes from `recipes.json`;
  - a gathered item is `raw`, so a tree stops there;
  - each item's `icon` is its tile in the one sheet `public/recipes/items.webp` (`SHEETS`, 16 tiles a row), shared by
    the three pages and the guides;
  - each item made by a recipe has an `href` to its home (below).
- `stationRecipes(book, station)` gives the recipes one page lists.

## The search (`RecipeBook`)

- `Crafting` (`components/archive/Crafting`) puts the shared `CraftingProvider` over the page with the book, the
  sheet, `BASE_PATH` and the card's facts (`ItemFacts`: subtitle and description in the page's language, sell value, a
  dish's bonus and minutes a unit).
- The shared `RecipeFinder` lists the station's recipes: up to three items held, the item wanted, the recipes that fit,
  a hundred at a time. Its form is the package's; the page's own form (React Hook Form) holds:
  - on the refiner page, the refiner's size (`SLOTS` 3 by default): the finder gets that many slots and only the
    recipes with no more ingredients; a change of size starts the finder again;
  - the switch "Include expedition-only recipes", off by default; on when the address asks for an item only an
    expedition teaches at this station.
- A click on any item opens its card over the page (the package's): its whole tree with the sum of what you gather,
  what makes it, the facts, what it goes into, the buttons that fill the search with its recipes, and the link to its
  home.

## An item's home

The page of the station that makes it the most ways, refiner first on a tie, then the Nutrient Processor, then by
hand, with `?want=<id>`: the provider reads it and the search starts with that item wanted (`docs/seo.md`, An item's
home). An item no recipe makes has no home.

## The trees of the Crafting guides

- `DishList` (`components/archive/DishList`): the dishes a guide's table names (`dishes`, ids only, from
  `statistics.json`) each as the shared `RecipeTree`, under the same `Crafting` provider: one craft, whole, down to what
  you gather.
- `LoopList` (`components/archive/LoopList`): the refiner loops, whose trees the generator writes into
  `statistics.json` (each node `[name, amount, tile, id]`, the id of the item in `recipes.json`). The shared tree
  would cut a loop where its first item comes back, so the page draws each written tree with the shared
  `TreeDrawing`, by the ids, under the same `Crafting` provider: an item's name and picture come from the book, and a
  click opens its card; a count of 0 prints none. Both guides get the items' texts in the page's language with their table (`texts`, from
  `tablesOf`).

## Messages

`archive.crafting.*` are the package's (its README lists them); `recipes.*` are the site's: the refiner sizes, the
stations' names, a sell value, a dish's bonus, a loop's gain, the variants' button, the expedition switch and an
expedition's name. Every one is in `lib/i18n/<language>.json` for the four languages; `npm test` fails on one missing.
