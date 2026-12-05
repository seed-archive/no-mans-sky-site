"use client";

import dynamic from "next/dynamic";

// `LoopList` loaded only where a page draws it: it carries the whole recipe book
// (`lib/crafting.ts`), and every other guide and quest shares the route. A
// client component, since a server component's dynamic import splits no code.
export const LazyLoopList = dynamic(() =>
  import("@/components/archive/LoopList").then((module) => module.LoopList),
);
