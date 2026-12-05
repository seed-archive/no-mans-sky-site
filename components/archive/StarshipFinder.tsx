"use client";

import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import dynamic from "next/dynamic";
import { useState } from "react";
import { FormattedMessage } from "react-intl";

import { Article } from "@/components/archive/Article";
import { Builder } from "@/components/archive/builder/Builder";
import type { ShipModule } from "@/lib/archive/builder/ship";

// One hull's builder over its tree of parts.
function builderOf(ship: ShipModule) {
  return function Hull() {
    return <Builder ship={ship} />;
  };
}

// The hulls of the starships a system offers, one tab each, each built on its own
// tree of parts (the owner, 2026-11-20). The other hulls join as their trees are read.
// A visitor builds one hull at a time, so each hull's parts load when its tab
// opens (the shuttle's alone weigh 276 KB), still rendered on the server.
const HULLS = [
  {
    id: "archive.hullExotic",
    Hull: dynamic(() =>
      import("@/lib/archive/exotic-parts").then(({ EXOTIC }) =>
        builderOf(EXOTIC),
      ),
    ),
  },
  {
    id: "archive.hullSail",
    Hull: dynamic(() =>
      import("@/lib/archive/sail-parts").then(({ SAIL }) => builderOf(SAIL)),
    ),
  },
  {
    id: "archive.hullFighter",
    Hull: dynamic(() =>
      import("@/lib/archive/fighter-parts").then(({ FIGHTER }) =>
        builderOf(FIGHTER),
      ),
    ),
  },
  {
    id: "archive.hullDropship",
    Hull: dynamic(() =>
      import("@/lib/archive/dropship-parts").then(({ DROPSHIP }) =>
        builderOf(DROPSHIP),
      ),
    ),
  },
  {
    id: "archive.hullScientific",
    Hull: dynamic(() =>
      import("@/lib/archive/scientific-parts").then(({ SCIENTIFIC }) =>
        builderOf(SCIENTIFIC),
      ),
    ),
  },
  {
    id: "archive.hullShuttle",
    Hull: dynamic(() =>
      import("@/lib/archive/shuttle-parts").then(({ SHUTTLE }) =>
        builderOf(SHUTTLE),
      ),
    ),
  },
];

// The starship builder: a hull switch over the builder core.
function Finder() {
  const [hull, setHull] = useState(0);
  const { Hull } = HULLS[hull];
  return (
    <Stack spacing={2}>
      <Tabs value={hull} onChange={(_event, value: number) => setHull(value)}>
        {HULLS.map((each) => (
          <Tab key={each.id} label={<FormattedMessage id={each.id} />} />
        ))}
      </Tabs>
      <Hull />
    </Stack>
  );
}

export function StarshipFinder(props: { html: string }) {
  return <Article html={props.html} widgets={{ finder: <Finder /> }} />;
}
