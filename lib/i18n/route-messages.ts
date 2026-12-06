import {
  MESSAGE_KEYS,
  type NestedMessages,
} from "@seed-archive/ui/localization";

// The messages the browser gets, a few a page rather than the whole catalogue
// (rimworld-site#168, the coordinator, 2026-12-06). Each entry is a message id
// or a namespace, a dotted path into `lib/i18n/<language>.json`. The server
// formats every text of a server component itself; only client components need
// messages in the browser. `test/route-messages.test.ts` reads every client
// module a page or the layout sends and fails on an id these lists miss.

// What every page's client parts use: the shared package's header and pages,
// the shell's footer (its links name every tool and the main quests), and a
// heading's copied link.
export const SHELL_MESSAGES: readonly string[] = [
  ...MESSAGE_KEYS,
  ...[
    "about",
    "allQuests",
    "artemisPath",
    "atlasPath",
    "browse",
    "capitalFreighterFinder",
    "cookingRecipes",
    "craftingRecipes",
    "freighterFinder",
    "game",
    "gameBugs",
    "gameVersion",
    "interceptorFinder",
    "linkCopied",
    "livingFrigateFinder",
    "livingShipFinder",
    "luckCalculator",
    "planetGlobe",
    "privacy",
    "puzzleAnswers",
    "quests",
    "releaseNotes",
    "starbirth",
    "starshipFinder",
    "statistics",
    "support",
    "terms",
    "tools",
    "yourLikes",
  ].map((id) => `archive.${id}`),
  "kinds",
];

// Every ship builder: its form, its search and the names of its parts.
const BUILDER = [
  ...[
    "builderFailed",
    "builderReload",
    "finderColour",
    "finderHull",
    "finderScheme",
    "finderSearch",
    "finderSignIn",
    "finderThird",
    "finderTrim",
    "searchRequestSoon",
  ].map((id) => `archive.${id}`),
  "part.name",
  "part.numbered",
  "part.sections",
];

// The cards of the Database's records, which build their labels from a field's
// name (`archive.${field}`): the whole `archive` namespace.
const RECORDS = ["archive", "kindLead", "kinds"];

// What a page's own client parts use beyond the shell, by the page's path
// without its language. A page not listed uses the shell's alone.
export const ROUTE_MESSAGES: Record<string, readonly string[]> = {
  "/": ["archive"],
  "/about": [
    "about",
    "galaxyType",
    "hull",
    "numbers.oneIn",
    "star",
    "toolBody",
    ...[
      "tourBack",
      "tourCount",
      "tourDone",
      "tourInMenu",
      "tourNext",
      "tourSkip",
      "tourStart",
    ].map((id) => `archive.${id}`),
  ],
  "/database/[kind]": RECORDS,
  "/database/[kind]/[id]": [...RECORDS, "activeTime", "habitat", "kind"],
  // A guide or a quest may draw recipe trees (`recipes`), a ship's render, and
  // the Sentinel puzzle's answers.
  "/guides/[slug]": ["recipes", "render", "sentinelMeme"],
  "/likes": RECORDS,
  "/quests/[slug]": ["recipes", "render", "sentinelMeme"],
  "/tools/cooking-recipes": ["recipes"],
  "/tools/capital-freighter-finder": [
    ...BUILDER,
    "archive.capitalFreighterShip",
    "archive.freighterColours",
    "archive.freighterPalette",
  ],
  "/tools/crafting-recipes": ["recipes"],
  "/tools/freighter-finder": [
    ...BUILDER,
    "archive.regularFreighterShip",
    "archive.freighterColours",
    "archive.freighterPalette",
  ],
  "/tools/how-lucky-am-i": ["luck"],
  "/tools/interceptor-finder": [
    ...BUILDER,
    "archive.finderPalette",
    "archive.interceptorBlack",
    "archive.interceptorSentinel",
    "archive.interceptorShip",
    "archive.interceptorTwo",
    "archive.interceptorWhite",
  ],
  "/tools/living-ship-finder": [
    ...BUILDER,
    "archive.livingShip",
    "archive.livingShipLookBlack",
    "archive.livingShipLookRibs",
    "archive.livingShipLookStripes",
    "archive.livingShipPalette",
    "archive.livingShipRibs",
    "archive.livingShipSkin",
    "archive.livingShipStripes",
  ],
  "/tools/organic-frigate-finder": [...BUILDER, "archive.livingFrigateShip"],
  "/tools/planet-globe": [
    "about.source",
    "kind",
    ...[
      "globeAlwaysDay",
      "globeCloudsHidden",
      "globeCloudsShown",
      "globeDayNight",
      "globeFilterOff",
      "globeFilterOn",
      "globeGraphics",
      "globeHigh",
      "globeLow",
      "globeMedium",
      "globeNote",
      "globePlanet",
      "globePointClose",
      "globePointCoordinates",
      "globePointNone",
      "globePointOpen",
    ].map((id) => `archive.${id}`),
  ],
  "/tools/starship-finder": [
    ...BUILDER,
    ...[
      "dropshipShip",
      "exoticShip",
      "fighterShip",
      "hullDropship",
      "hullExotic",
      "hullFighter",
      "hullSail",
      "hullScientific",
      "hullShuttle",
      "sailShip",
      "scientificShip",
      "shuttleShip",
    ].map((id) => `archive.${id}`),
  ],
};

// The part of a catalogue the paths name, in its nested shape. A path the
// catalogue lacks is left out, as a missing message is (the translation test
// fails on a language that lacks an English one).
export function pickMessages(
  catalogue: NestedMessages,
  paths: readonly string[],
) {
  const picked: NestedMessages = {};
  for (const path of paths) {
    const parts = path.split(".");
    let from: string | NestedMessages | undefined = catalogue;
    for (const part of parts) {
      from = typeof from === "object" ? from[part] : undefined;
    }
    if (from === undefined) {
      continue;
    }
    let into = picked;
    for (const part of parts.slice(0, -1)) {
      into = (into[part] ??= {}) as NestedMessages;
    }
    into[parts[parts.length - 1]] = from;
  }
  return picked;
}
