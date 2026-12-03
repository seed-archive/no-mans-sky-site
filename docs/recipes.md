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
- `stationRows(station)` gives one page's recipes as the generator writes them.

## The recipe pages (`RecipeBook`)

The three pages draw the site's own table and card (the owner's decision, seed-archive/packages#59), not the
package's finder; the package's tree stays in the guides (below).

- The form (React Hook Form, `Filter` of `lib/archive/recipe-book.ts`): three slots of ingredients, the item wanted,
  on the refiner page the refiner's size (`SLOTS` 3 by default; a smaller one empties the slots past it and the page
  says which refiner the slots filled need), the switch "Include expedition-only recipes", off by default, and Clear.
- `matches(row, filter)`: a recipe shows when it fits the refiner, the switch allows it, it holds every ingredient
  picked, each as often as picked, and it gives the item wanted. The count of recipes shown stands over the table.
- The table (`RecipeRows`): the item made, its expedition under it where only an expedition teaches it, and its
  ingredients under one another; a click on any item opens its card.
- The card (a dialog): the item's picture, name, kind and description in the page's language (`itemOf`), its sell
  value, a dish's bonus, its assembly steps (`RecipeTreeSwitch`: Short, the last step; Full, every step down to what you
  gather, the cheapest way, `lib/archive/recipe-tree.ts`, at most `FULL_DEPTH` deep), what makes it and what it goes
  into (each `CARD_ROWS` rows, then how many more), and the buttons that fill the form with those recipes.
- The address, read in the browser only, so the page stays static: `?want=<id>` starts the form on that item wanted,
  with the switch on where only an expedition teaches it here (`filterFor`); `?result=<id>` opens that item's card
  (`cardFor`). An id the page's recipes do not name is ignored.

## An item's home

The page of the station that makes it the most ways, refiner first on a tie, then the Nutrient Processor, then by
hand, with `?want=<id>`: the page reads it and the form starts with that item wanted (`docs/seo.md`, An item's home).
An item no recipe makes has no home.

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

`archive.crafting.*` are the package's (its README lists them), for the guides' trees and cards; `recipes.*` are the
site's: the refiner sizes, the stations' names, a sell value, a dish's bonus, a loop's gain, the variants' button, the
expedition switch and an expedition's name, and the recipe pages' form, table and card (slots, item wanted, Clear, the
count, the columns, made from, used in, the tree's depths, more, Close, the refiner the slots need). Every one is in `lib/i18n/<language>.json` for the four languages; `npm test` fails on one missing.
