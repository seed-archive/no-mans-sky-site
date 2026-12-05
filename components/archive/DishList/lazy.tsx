"use client";

import dynamic from "next/dynamic";

// `DishList` loaded only where a page draws it: it carries the whole recipe book
// (`lib/crafting.ts`), and every other guide and quest shares the route. A
// client component, since a server component's dynamic import splits no code.
export const LazyDishList = dynamic(() =>
  import("@/components/archive/DishList").then((module) => module.DishList),
);
