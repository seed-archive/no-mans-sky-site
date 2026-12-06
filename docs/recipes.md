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

Each page is static: the server renders the Markdown of `content/<language>/<slug>.md` and the search at the page's
first bench, from that bench's slice; the browser reads the address and goes to its own.

## Data: one book on the server, slices by endpoint

The portal's `docs/crafting.md`, The data: the page never carries the whole book.

- `lib/archive/recipes.json` is written by the No Man's Sky generator and never edited by hand. It holds `items` (each
  item's name, subtitle, description, sell value, tile, a dish's bonus, and whether it is gathered) and one list a
  station of compact rows `[result, amount, ingredients, seconds, expedition]`.
- `lib/crafting.ts` (`server-only`) builds the shared `Book` of `@seed-archive/ui/crafting` from it for a language
  (`recipeBook`, built once a language), every recipe of the three stations, so a tree and a card cross them:
  - a refiner recipe stands at every refiner it fits, the smallest first (`at`: `refiner-portable` for one ingredient,
    then `refiner-medium`, `refiner-large`), so a bench's slice holds what it makes; the others stand at `cooking`
    and `crafting`; the stations' names are items of the book, from the messages `recipes.station*`;
  - `seconds` is the time one batch takes; an expedition-only craft carries `unlock: ["expedition-<n>"]`, whose item
    is named from `recipes.expedition`;
  - every expedition-only craft stands after the others, and among the rest the cheapest in its ingredients at base
    value comes first (`costOf`); a tree takes an item's first recipe, so it takes the way a player would choose and
    can learn (Carbon Nanotubes from Carbon by hand, not from Chewy Wires at the Nutrient Processor). A bench's slice
    keeps this order, so its table reads cheapest first;
  - an item's name, subtitle and description are the game's own in the page's language (`recipeTexts`, from
    `lib/i18n/statistics/game/<language>.json`, written by the No Man's Sky generator by each text's own id); a text
    missing there, and every text in English, comes from `recipes.json`;
  - an item's `facts`, formatted on the server in the page's language: `subtitle`, `description`, `sells` (the sell
    value's line), and for a dish `bonus` and `food` (the Nutrient Ingestor's line);
  - a gathered item is `raw`, so a tree stops there; each item's `icon` is its tile in the one sheet
    `public/recipes/items.webp` (`sheets`, 16 tiles a row); each item made by a recipe has an `href` to its home.
- Two endpoints, static files built with the site (`dynamic = "force-static"`, `generateStaticParams` over every value):
  - `GET /no-mans-sky/api/recipes/<page>/<bench>/<lang>` (`app/api/recipes/[page]/[station]/[lang]/route.ts`): the
    bench's slice (`benchSlice`, the package's `stationSlice`): its recipes and only the items and sheet they name.
    `<page>` is `crafting-recipes` or `cooking-recipes`, `<bench>` a bench's address (`portable-refiner`,
    `medium-refiner`, `large-refiner`, `by-hand`, `nutrient-processor`); an address no file has reaches the handler (`dynamicParams = true`), which answers 404,
    as it does for a bench of another page, an unknown item or language;
  - `GET /no-mans-sky/api/recipes/item/<id>/<lang>` (`app/api/recipes/item/[id]/[lang]/route.ts`): an item card's
    slice (`itemSlice`, the package's `cardSlice`): the item's whole tree, its first `CARD_ROWS` (12) makers and
    users, and `more: { makers, users }` with the counts left.
- The browser asks them with TanStack Query (`components/archive/RecipeCard/queries.ts`): the keys
  `["recipes", page, null, bench, lang]` and `["recipes", "item", id, lang]`, `staleTime: Infinity`. The proxy leaves
  `/api` alone: an endpoint's path names its own language.
- `test/recipe-endpoints.test.ts`: a bench's response, its rows exactly the data's, its items only what they name, in
  the page's language; the first view the first bench alone; a card's tree and its `more`; `generateStaticParams`
  over every page, bench, item and language. `test/client-boundary.test.ts` fails when a client module reaches
  `recipes.json`.

## The recipe pages (`RecipeBook`)

The two pages draw the site's own table and card (the owner's decision, seed-archive/packages#59), not the
package's finder; the package's tree stays in the guides (below).

- The form (React Hook Form, `Filter` of `lib/archive/recipe-book.ts`), in its first row:
  - "Station" (`Bench`, shown when a page has more than one): Portable, Medium, Large Refiner, then By hand
    (`RECIPE_PAGES`), the first by default. A refiner takes as many ingredients as `BENCH_SLOTS`: one, two, three.
    A new station empties the item wanted and the slots past its room.
  - "What you want to make": the items the station makes, by name.
  - Clear: empties the item and the slots, keeps the station and the switch; disabled when nothing is picked.
- Under them, three slots of ingredients (the ingredients of the station's recipes; the slots past the station's
  room are disabled), at a refiner the line naming the smallest refiner the slots filled need, and the switch
  "Include expedition-only recipes", off by default, shown when the station has such recipes.
- The table holds the bench's slice: the first bench's comes in the page's props from the server, another's from
  its endpoint when picked (the last one stays in view until it arrives). `matches(recipe, filter)` runs in the
  browser: a recipe shows when the switch allows it, it holds every ingredient picked, each as often as picked, and it
  gives the item wanted. The count of recipes shown stands over the table; the filter only hides (`display: none`)
  the rows it leaves out, so the first bench's rows are in the HTML for a crawler.
- No recipe of No Man's Sky takes "one of" several items (each ingredient in `recipes.json` is one item), so neither
  the table nor the card draws the shared "one of" block.
- The table (`RecipeRows`): "Item | Ingredients", every cell at the top of its row; the item made, its expedition
  under it where only an expedition teaches it, and its ingredients under one another. Under the item made, how long
  one batch takes at a refiner or the Nutrient Processor (`recipes.seconds`, or `recipes.minutes` from a minute up,
  to a tenth), from the recipe's `seconds` in `recipes.json`, the time the game really takes; a craft by hand has
  none and prints none. A count above 1 stands on the
  picture's badge (`SlotTile`'s `amount`), the item made's too; a click on any item opens its card.
- The card (`components/archive/RecipeCard`, shared by the guides) is the shared `ItemCard` of
  `@seed-archive/ui/crafting` (the portal's `docs/crafting.md`, The item card), under the page's `CraftingProvider`,
  over the item's card slice from its endpoint. Its picture and name show at once, from the slice the item was clicked
  in (`OpenCard`); then the package draws its tree, what makes it and what it goes into (each its first `CARD_ROWS`
  rows, then `more`'s count, every row with its time and its expedition), its loading (`archive.crafting.loading`) and
  a failure (`archive.crafting.failed`). The site fills its slots: `header` (the kind and the expedition that teaches
  it), `facts` (description, sell value, a dish's bonus, from the card slice's `item.facts`), and on a recipe page
  `actions` (the two buttons that fill the form). A bench's and a guide's slices carry no facts (`bare`): a table and
  a tree show names and pictures, and the card reads the facts from its own slice.
- The address, read in the browser only, so the page stays static: `?station=<slug>` opens that bench (an unknown
  one opens the first, `benchNamed`); `?want=<id>`, an item id in any case, picks that item once the bench's slice is
  here, with the switch on where only an expedition teaches it there (`wantAt`); a want the bench does not make is
  ignored; a want with no station asks the item's card and opens the page's bench that makes it the most ways
  (`homeBench`), a refiner as the Large. The form writes the bench and the item, lower case, back into the address by
  `history.replaceState` (`addressOf`), so Back leaves the page. `?result=<id>` opens that item's card.

## An item's home

The page that lists the station that makes it the most ways, refiner first on a tie, then the Nutrient Processor,
then by hand, with `?want=<id>`: the page reads it and opens that station with the item wanted (`docs/seo.md`, An
item's home). An item no recipe makes has no home.

## The trees of the Crafting guides

- `DishList` (`components/archive/DishList`): the dishes a guide's table names (`dishes`, ids only, from
  `statistics.json`) each as the shared `RecipeTree`: one craft, whole, down to what you gather. The table carries its
  slice (`book`, `treeSlice` of `lib/crafting.ts`: the dishes' cards joined, each dish's whole tree in it).
- `LoopList` (`components/archive/LoopList`): the refiner loops, whose trees the generator writes into
  `statistics.json` (each node `[name, amount, tile, id]`, the id of the item in `recipes.json`). The shared tree
  would cut a loop where its first item comes back, so the page draws each written tree with the shared
  `TreeDrawing`, by the ids: an item's name and picture come from the table's slice (`book`, `itemsSlice`: the
  loop's items alone); a count of 0 prints none.
- Both are drawn under `Crafting` (`components/archive/Crafting`), a `CraftingProvider` over the slice whose click on
  an item opens the shared card (`RecipeCard`) from the item's endpoint. Their code loads lazily (`lazy.tsx` beside
  each, `docs/guide-numbers.md`).

## Messages

`archive.crafting.*` are the package's (its README lists them), for the guides' trees and cards; `recipes.*` are the
site's: the refiner sizes, the stations' names, a sell value, a dish's bonus, a loop's gain, the variants' button, the
expedition switch and an expedition's name, and the recipe pages' form, table and card (slots, item wanted, Clear, the
count, the columns, made from, used in, the tree's depths, more, Close, the refiner the slots need). Every one is in `lib/i18n/<language>.json` for the four languages; `npm test` fails on one missing.

In Spanish a recipe is "fórmula" on every page and at every station, the game's own word: its catalogue calls
recipes "Fórmulas" (`UI_PORTAL_CAT_RECIPES`) and a refiner's "Fórmulas de refinador" (`UI_PORTAL_CAT_REC_REF2`). Its
one "Recetas de cocina" (`UI_PORTAL_CAT_REC_COOKER`) is not followed, so a dish's recipe reads the same as any other.
`lib/i18n/glossary.json` holds the term, and `test/glossary.test.ts` fails on "receta" in the Spanish texts.
