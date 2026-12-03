import { ITEMS } from "@/lib/archive/items";
import { toolPath } from "@/lib/archive/paths";
import type { Cell } from "@/lib/archive/luck";

// One item as the How lucky am I form holds it: its tab, its type (a tool's
// body or a ship's hull), its class as an index of C, B, A, S, the
// supercharged slots it was found with, and the card numbers the form asks
// for, by field name. The address of the calculator carries it, so a record of
// the Database opens the form filled with its own item.
export type LuckItem = {
  tab: string;
  type: string;
  klass: number;
  cells: Cell[];
  fields: Record<string, string>;
};

// Every field a form of the calculator can ask for.
const FIELDS = new Set([...ITEMS.toolStats, ...ITEMS.shipStats]);

// The calculator's tab for a type: a staff and an Interceptor have their own.
export function luckTab(ship: boolean, type: string) {
  if (ship) {
    return type === "interceptor" ? "interceptor" : "ship";
  }
  return type === "staff" ? "staff" : "multitool";
}

// A slot in the address is `column.row`, slots joined by `_`.
function cellsText(cells: Cell[]) {
  return cells.map(([column, row]) => `${column}.${row}`).join("_");
}

function cellsOf(text: string): Cell[] {
  return text
    .split("_")
    .map((pair) => pair.split(".").map(Number))
    .filter(
      (pair): pair is Cell =>
        pair.length === 2 &&
        pair.every((at) => Number.isInteger(at) && at >= 0),
    );
}

// The item a tab's form starts from: `item` when the tab holds its type, null
// otherwise, so a type the tab does not list never reaches its select.
export function itemFor(types: string[], item: LuckItem | null) {
  return item && types.includes(item.type) ? item : null;
}

// The calculator's address filled with `item`.
export function luckHref(item: LuckItem) {
  const query = new URLSearchParams({
    tab: item.tab,
    type: item.type,
    class: ITEMS.classes[item.klass],
  });
  if (item.cells.length) {
    query.set("cells", cellsText(item.cells));
  }
  for (const [name, value] of Object.entries(item.fields)) {
    query.set(name, value);
  }
  return `${toolPath("how-lucky-am-i")}?${query}`;
}

type Query = Record<string, string | string[] | undefined>;

// The item an address names, or null when it names none: an address without a
// type or a class opens the form as it is. A value the form does not know (a
// slot outside numbers, a field no form asks for) is left out; the form checks
// the rest against its tab on Submit.
export function luckItemOf(query: Query): LuckItem | null {
  const one = (name: string) => {
    const value = query[name];
    return typeof value === "string" ? value : undefined;
  };
  const tab = one("tab");
  const type = one("type");
  const klass = ITEMS.classes.indexOf(one("class") ?? "");
  if (!tab || !type || klass < 0) {
    return null;
  }
  const fields: Record<string, string> = {};
  for (const name of FIELDS) {
    const value = one(name);
    if (value !== undefined && Number.isFinite(Number(value))) {
      fields[name] = value;
    }
  }
  return { tab, type, klass, cells: cellsOf(one("cells") ?? ""), fields };
}
