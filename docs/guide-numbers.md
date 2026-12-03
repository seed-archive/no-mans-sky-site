# Numbers in the guides

How a number of a guide or a quest reaches the page in the page's language.

## Where numbers come from

The No Man's Sky generator writes `lib/archive/statistics.json`: every text of a page is a catalogue key, and every
number is a mark `{ k, v }`, its kind and its value. A sentence or a cell with numbers in it is a template,
`{ t, v }`: `t` is a catalogue key whose text has holes `{0}`, `{1}`…, and `v` the marks for them. The texts are
`lib/i18n/statistics/<language>.json` (English written by the generator, the rest translated), read by
`lib/i18n/statistics.ts`.

## How a number prints

`printNumber(kind, value, style)` in `lib/archive/statistics-format.ts` is the one place a number becomes text:

| Kind | Prints |
|---|---|
| `count` | rounded to a whole number, grouped in the language |
| `about` | to two figures with the language's "about" from 100 up (a recount moves the exact number) |
| `median` | a whole number from 10 up or when whole, else one decimal |
| `tenths` | one decimal |
| `share`, `smallShare` | a percentage; under `SMALLEST_SHARE` the language's "under" |
| `oneIn` | the language's "one in N", N to two figures |
| `plain`, `plus` | every digit, no grouping; `plus` with a sign |

The `style` is the page's locale and its words around a number (`numbers` in `lib/i18n/<language>.json`).

## A word beside a number

The word's form depends on the number in most languages (Russian has three forms), so a text never fixes one:

- **A template's hole** may be `{0, plural, one {# мультитул} few {# мультитула} many {# мультитулов} other {# мультитула}}`
  instead of `{0}`. `printValue` formats that expression alone with `intl-messageformat` in the page's locale; `#` is
  the number as `printNumber` prints it. The rest of the template is never parsed as ICU.
- **A guide's Markdown** marks `{{name, plural, one {# …} other {# …}}}` around a page number; `fillStatistics` in
  `lib/archive/statistics.ts` formats it the same way.
- In both, the form follows the number the reader sees, `shownNumber(mark)`: "about 1,000 planets" for 1,021, a
  count rounded to a whole, a median or tenths to its decimal. A share or a "one in N" keeps its value, since no
  word is counted by it.
- A plain `{0}` stays where the word does not depend on the number: a share ("в 3,2 % систем"), a range ("от {0} до
  {1}"), a unit symbol.

## Tests

- `test/plurals.test.ts`: a template's plural takes each Russian form (21, 22, 25, 11) and both German ones, follows
  the rounded number of an `about`, leaves a plain hole as it was, and every plural of every catalogue parses.
- `test/numbers.test.ts`: the kinds in Russian and German, and English as it was.
