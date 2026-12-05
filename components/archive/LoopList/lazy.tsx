"use client";

import dynamic from "next/dynamic";

// `LoopList` loaded only where a page draws it: its drawings and card are code
// no other guide or quest of the shared route needs. A client component, since
// a server component's dynamic import splits no code.
export const LazyLoopList = dynamic(() =>
  import("@/components/archive/LoopList").then((module) => module.LoopList),
);
