# How lucky am I

The tool at `/tools/finds/how-lucky-am-i` scores one multitool or one claimed ship from 0 to 100 against the items
the game gives of its type and class.

## Pages and parts

- `app/[lang]/tools/finds/how-lucky-am-i/page.tsx`: the page; its text is `content/<language>/how-lucky-am-i.md`,
  and the form stands at the Markdown's `calculator` widget.
- `components/archive/LuckCalculator.tsx`: four tabs, `multitool`, `staff`, `ship`, `interceptor`, each its own
  form in React Hook Form: the type (a tool's body or a ship's hull), the class, the supercharged slots on the
  technology grid (7 by 4 for a tool, 10 by 3 for a ship), and the card numbers the type and class hold. Nothing is
  scored until Submit; Clear empties the form. Every form stays mounted, so a tab keeps what was typed in it.
- `lib/archive/luck.ts`: the score, from `lib/archive/item-values.json` (the stat quantiles and class odds the
  No Man's Sky generator writes), and the cards: `damageCard`, `scannerCard` and their inverses.

## The address

The calculator reads its form from the address, so a link can open it filled (`lib/archive/luck-link.ts`):

| Key | Value |
|---|---|
| `tab` | the tab's slug; alone it only picks the tab |
| `type` | a type key of `item-values.json` (`rifle`, `staff`, `fighter`, `interceptor`…) |
| `class` | `C`, `B`, `A` or `S` |
| `cells` | the supercharged slots as `column.row`, joined by `_` |
| `damage`, `mining`, `scanner`, `shield`, `hyperdrive`, `agile` | the card numbers, as the game's card prints them |

`luckItemOf` turns the query into a `LuckItem`, or null without a `type` or a `class` (the form opens as it is).
It drops a slot that is not two whole numbers and a field no form asks for. `itemFor` gives the item to a tab only
when the tab lists its type; a form takes at most four slots. The form checks the rest on Submit, as it checks what a
reader types.

## From a record

A tool or ship record of the Database carries `luck` (`lib/archive/read/stats.ts`, `toolLuckItem`,
`shipLuckItem`): its tab (`luckTab`: a staff and an Interceptor have their own), type, class, the slots it was found
with (`natural_supercharged`, or `supercharged` where no natural list is kept), and its card numbers, one decimal:

- a tool: Damage Potential, the Boltcaster's or, on an Atlantid, the beam's (`damageCard`), and Scanner Range
  (`scannerCard`);
- a ship: the four numbers of its card, the same the record shows (`shipCard`); none without the model draws.

The record's note (`components/archive/RecordNote.tsx`) links `luckHref(luck)` with `archive.noteLuckyItem`; a record
without its type or class keeps the bare link, `archive.noteLucky`. A staff's head is not carried: the form keeps its
first head.

## Tests

`test/luck-link.test.ts`: a rifle and an Interceptor survive the trip record → address → form with every value; a
staff and an Interceptor take their own tabs; an address without a class, with a type its tab does not list, or with
unknown keys and slots opens the form without them.
