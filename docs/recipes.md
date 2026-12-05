# Recipes: the two recipe pages and the trees of the Crafting guides

What a player does here: finds what the refiners, the Nutrient Processor and crafting by hand make from what he holds,
or what an item needs down to what he gathers.

## Pages

| Address | Stations | Component |
|---|---|---|
| `/tools/crafting-recipes` | the three refiners and crafting by hand | `components/archive/RecipeBook` with `stations={["refiner", "crafting"]}` |
| `/tools/cooking-recipes` | the Nutrient Processor | the same, `stations={["cooking"]}` |

The two stand under the Recipes group of the Tools menu, a divider only ([menu.md](menu.md)).

The Nutrient Processor keeps a page of its own: it holds more recipes than the others together. The shape of both
pages follows the portal's `docs/crafting.md` → The recipe tool, the same on every game's site. The old
`/tools/recipes/refiner-recipes` (and its older short forms) redirects to the crafting page (`next.config.ts`,
`OLD_REFINER_PATHS`).

Each page is static: the server renders the Markdown of `content/<language>/<slug>.md` and the search at the first
station without an address; the browser reads the address and draws the search again.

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
  - every expedition-only craft stands after the others, and among the rest the cheapest in its ingredients at base
    value comes first (`costOf`), the stations' order refiner, Nutrient Processor, by hand breaking a tie; a tree
    takes an item's first recipe, so it takes the way a player would choose and can learn (Carbon Nanotubes from
    Carbon by hand, not from Chewy Wires at the Nutrient Processor; `test/crafting-book.test.ts`);
  - an item's name, subtitle and description are the game's own in the page's language: `recipeTexts(language)`
    (`lib/i18n/statistics.ts`) reads the keys `recipes.<id>`, `recipe-subtitles.<id>` and `recipe-descriptions.<id>`
    of the language's catalogue (`lib/i18n/statistics/game/<language>.json`, written by the No Man's Sky generator
    from the game's tables by each text's own id) on the server, and the page passes them to `Crafting` as
    `RecipeTexts`; a text missing there, and every text in English, comes from `recipes.json`;
  - a gathered item is `raw`, so a tree stops there;
  - each item's `icon` is its tile in the one sheet `public/recipes/items.webp` (`SHEETS`, 16 tiles a row), shared by
    both pages and the guides;
  - each item made by a recipe has an `href` to its home (below).
- `stationRows(station)` gives a station's recipes as the generator writes them; `waysOf(stations)`
  (`lib/archive/recipe-book.ts`) gives a page's recipes, each with its station.

## The recipe pages (`RecipeBook`)

The two pages draw the site's own table and card (the owner's decision, seed-archive/packages#59), not the
package's finder; the package's tree stays in the guides (below).

- The form (React Hook Form, `Filter` of `lib/archive/recipe-book.ts`), in its first row:
  - "Station" (`Bench`, shown when a page has more than one): Portable, Medium, Large Refiner, then By hand
    (`benchesOf`), the first by default. A refiner takes as many ingredients as `BENCH_SLOTS`: one, two, three.
    A new station empties the item wanted and the slots past its room.
  - "What you want to make": the items the station makes, by name.
  - Clear: empties the item and the slots, keeps the station and the switch; disabled when nothing is picked.
- Under them, three slots of ingredients (the ingredients of the station's recipes; the slots past the station's
  room are disabled), at a refiner the line naming the smallest refiner the slots filled need, and the switch
  "Include expedition-only recipes", off by default, shown when the station has such recipes.
- `matches(way, filter)`: a recipe shows when it is made at the station and fits it (`madeAt`), the switch allows it,
  it holds every ingredient picked, each as often as picked, and it gives the item wanted. The count of recipes shown
  stands over the table. Every recipe of every station stays in the table's HTML, the server's too, so the page is
  whole for a crawler; the filter only hides (`display: none`) the rows it leaves out.
- No recipe of No Man's Sky takes "one of" several items (each ingredient in `recipes.json` is one item), so neither
  the table nor the card draws the shared "one of" block.
- The table (`RecipeRows`): "Item | Ingredients", every cell at the top of its row; the item made, its expedition
  under it where only an expedition teaches it, and its ingredients under one another. Under the item made, how long
  one batch takes at a refiner or the Nutrient Processor (`recipes.seconds`, or `recipes.minutes` from a minute up,
  to a tenth), from the recipe's `seconds` in `recipes.json`, the time the game really takes; a craft by hand has
  none and prints none. A count above 1 stands on the
  picture's badge (`SlotTile`'s `amount`), the item made's too; a click on any item opens its card.
- The card (a dialog): the item's picture, name, kind and description in the page's language (`itemOf`), its sell
  value, a dish's bonus, its assembly steps (the shared `RecipeTree` of `@seed-archive/ui/crafting` under the
  `Crafting` provider, as the guides draw it: whole by default, one arrow button to the last step and back, each item
  centred over its own bar, counts on the slots' badges; a click on an item in it opens this page's card through the
  provider's `onOpen`), what makes it and what it goes into (each `CARD_ROWS` rows, then how many more), and the buttons that fill the form with those recipes.
- The address, read in the browser only, so the page stays static (`filterFor`): `?station=<slug>` opens that
  station (`portable-refiner`, `medium-refiner`, `large-refiner`, `by-hand`; an unknown one opens the first);
  `?want=<id>`, an item id in any case, picks that item, with the switch on where only an expedition teaches it there.
  A want the station does not make is ignored; a want with no station opens the station that makes it the most ways,
  a refiner as the Large. The form writes the station and the item, lower case, back into the address by
  `history.replaceState` (`addressOf`), so Back leaves the page. `?result=<id>` opens that item's card (`cardFor`);
  an id the page's recipes do not name is ignored.

## An item's home

The page that lists the station that makes it the most ways, refiner first on a tie, then the Nutrient Processor,
then by hand, with `?want=<id>`: the page reads it and opens that station with the item wanted (`docs/seo.md`, An
item's home). An item no recipe makes has no home.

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
- The browser builds the book from the whole `recipes.json`, since a card opened from another card reaches any
  item: `lib/crafting.ts` imports it in the browser, and only `Crafting` and the recipe pages use it. A book built on
  the server and passed as props weighs more than the file and is not cached between pages, so it stays in the
  browser. The guides load `DishList` and `LoopList` lazily (`lazy.tsx` beside each, `docs/guide-numbers.md`), so
  the file reaches only the pages that draw a recipe.

## Messages

`archive.crafting.*` are the package's (its README lists them), for the guides' trees and cards; `recipes.*` are the
site's: the refiner sizes, the stations' names, a sell value, a dish's bonus, a loop's gain, the variants' button, the
expedition switch and an expedition's name, and the recipe pages' form, table and card (slots, item wanted, Clear, the
count, the columns, made from, used in, the tree's depths, more, Close, the refiner the slots need). Every one is in `lib/i18n/<language>.json` for the four languages; `npm test` fails on one missing.

In Spanish a recipe is "fórmula" on every page and at every station, the game's own word: its catalogue calls
recipes "Fórmulas" (`UI_PORTAL_CAT_RECIPES`) and a refiner's "Fórmulas de refinador" (`UI_PORTAL_CAT_REC_REF2`). Its
one "Recetas de cocina" (`UI_PORTAL_CAT_REC_COOKER`) is not followed, so a dish's recipe reads the same as any other.
`lib/i18n/glossary.json` holds the term, and `test/glossary.test.ts` fails on "receta" in the Spanish texts.
