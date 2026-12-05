"use client";

import dynamic from "next/dynamic";

// `DishList` loaded only where a page draws it: its trees, tables and card are
// code no other guide or quest of the shared route needs. A client component,
// since a server component's dynamic import splits no code.
export const LazyDishList = dynamic(() =>
  import("@/components/archive/DishList").then((module) => module.DishList),
);
