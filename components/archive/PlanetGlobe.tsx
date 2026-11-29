"use client";

import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Close from "@mui/icons-material/Close";
import { DayNight } from "@seed-archive/globe/day-night";
import { CloudSwitch } from "@seed-archive/globe-atmosphere/cloud-switch";
import { FilterSwitch } from "@seed-archive/globe/filter-switch";
import { Toolbar } from "@seed-archive/globe/toolbar";
import {
  Quality,
  QUALITY,
  type Quality as Samples,
} from "@seed-archive/globe-tiles/quality";
import Typography from "@mui/material/Typography";
import dynamic from "next/dynamic";
import { useLocalRouter } from "@/components/providers/LanguageProvider";
import { useEffect, useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import type { GlobeClient } from "@seed-archive/globe/client";
import type { GlobeMarker } from "@seed-archive/globe/globe";

import { Article } from "@/components/archive/Article";
import LocalLink from "@/components/archive/LocalLink";
import { toolPath } from "@/lib/archive/paths";
import type { GlobePlanet, GlobePoint } from "@/lib/archive/read/globe";
import { BASE_PATH } from "@/lib/site";

// three.js is large and only this page needs it: it loads with the globe and its tiles.
const Globe = dynamic(() => import("@seed-archive/globe/globe"), {
  ssr: false,
});
const Tiles = dynamic(
  () => import("@seed-archive/globe-tiles/tiles").then((one) => one.Tiles),
  { ssr: false },
);
const Halo = dynamic(
  () => import("@seed-archive/globe-atmosphere/halo").then((one) => one.Halo),
  { ssr: false },
);
const Filter = dynamic(
  () => import("@seed-archive/globe/filter").then((one) => one.Filter),
  { ssr: false },
);
const CloudShell = dynamic(
  () =>
    import("@seed-archive/globe-atmosphere/cloud-shell").then(
      (one) => one.CloudShell,
    ),
  { ssr: false },
);
// The game's cloud map and its normal map (the owner, 2026-11-29: the game's own picture; the generator's
// docs/planet/colours.md, The clouds seen from orbit).
const CLOUD_MAP = `${BASE_PATH}/globe/clouds.webp`;
const CLOUD_NORMAL = `${BASE_PATH}/globe/clouds-normal.webp`;
// The game's screen filters, one strip a filter named by its value (the generator's docs/planet/colours.md, A
// planet's screen filter); every table is 32 a side but Vintage (20) and Green (27), 16.
const FILTERS = `${BASE_PATH}/globe/filters`;
const SMALL_FILTERS = [20, 27];
// Where the sun's light sits among `globeAtmosphere`'s 24 numbers: the sixth colour.
const LIGHT_AT = 15;

// Space behind the globe, as the ship renders have it.
const SPACE = "#161a20";
// A point the globe marks; one with an item found there is drawn brighter.
const DOT = { radius: 5, fill: "#f2c94c" };
const DOT_BARE = { radius: 4, fill: "#c9d1d9" };
// The ground a pixel covers at the closest view, metres: agreed with the map session for now (the generator's
// docs/planet/globe.md), the terrain having detail of metres.
const CLOSEST_PIXEL = 16;
// The package's tile, pixels a side.
const TILE = 256;
// The point under the sun when the reader turns night on: the point the camera first faces (the package starts at
// lat 0, lon 0), so the first view stays day and the night lies behind. Our own choice: where the game's star stands
// over a planet is not traced yet (the generator's docs/planet/globe.md).
const SUN = { lat: 0, lon: 0 };

// How deep the globe splits a face for a planet of `radius` metres: a face spans about a quarter of its
// circumference, and depth d cuts it into 2^d tiles of `TILE` pixels.
function maxDepth(radius: number) {
  const face = (radius * Math.PI) / 2;
  return Math.max(0, Math.ceil(Math.log2(face / (TILE * CLOSEST_PIXEL))));
}

// The generator, built to WebAssembly, computing the planet in the visitor's workers; made in the browser only.
function useGlobeClient() {
  const [client, setClient] = useState<GlobeClient | null>(null);
  useEffect(() => {
    let made: GlobeClient | null = null;
    let live = true;
    void import("@seed-archive/globe/client").then(({ GlobeClient }) => {
      if (live) {
        made = new GlobeClient(
          new URL(`${BASE_PATH}/wasm/globe.js`, location.href).href,
        );
        setClient(made);
      }
    });
    return () => {
      live = false;
      made?.close();
    };
  }, []);
  return client;
}

// What the page asks once a planet: its 256 colours, its radius, for the depth, and its air as the game's halo
// shader takes it (`globeAtmosphere`, 24 numbers, empty for a planet without air; the generator's
// docs/planet/colours.md, The halo's shader), passed to the halo as it is.
type Planet = {
  seed: string;
  palette: Uint8ClampedArray;
  maxDepth: number;
  air: number[];
  clouds: number[];
  // The planet's screen filter, its value in the game's filter list, or −1 for none.
  filter: number;
};

function usePlanet(client: GlobeClient | null, seed: string | null) {
  const [planet, setPlanet] = useState<Planet | null>(null);
  useEffect(() => {
    if (!client || !seed) {
      return;
    }
    let live = true;
    void Promise.all([
      import("@seed-archive/globe-tiles/client").then(({ palette }) =>
        palette(client, seed),
      ),
      client.call<number>("planetRadius", [seed]),
      client.call<ArrayLike<number>>("globeAtmosphere", [seed]),
      client.call<ArrayLike<number>>("globeClouds", [seed]),
      client.call<number>("globeFilter", [seed]),
    ]).then(([palette, radius, sky, clouds, filter]) => {
      if (live) {
        setPlanet({
          seed,
          palette,
          maxDepth: maxDepth(radius),
          air: Array.from(sky),
          clouds: Array.from(clouds),
          filter,
        });
      }
    });
    return () => {
      live = false;
    };
  }, [client, seed]);
  return planet?.seed === seed ? planet : null;
}

type PointMarker = GlobeMarker & { point: GlobePoint };

// The label of a building type the archive's sources already name (`about.source`); a crash site has none, its
// ship says what it is.
const BUILDING_LABEL: Record<string, string> = {
  Shop: "about.source.shop",
  Monolith: "about.source.monolith",
  DroneHive: "about.source.pillar",
  RobotHead: "about.source.head",
  Beacon: "about.source.beacon",
  CrashedFreighter: "about.source.freighter",
  DropPod: "about.source.droppod",
  Debris: "about.source.debris",
};

// What a clicked point is, over the globe: the item found there, its kind and building, the place, and the way to
// its record, so the reader decides whether to leave the globe (the owner, 2026-11-27).
function PointCard(props: { point: GlobePoint; onClose: () => void }) {
  const { point, onClose } = props;
  const intl = useIntl();
  const building = BUILDING_LABEL[point.building];
  // As the record's page and the game print them, with a point in every language.
  const place = (value: number) => value.toFixed(2);
  return (
    <Paper
      elevation={3}
      sx={{
        position: "absolute",
        left: 12,
        bottom: 12,
        maxWidth: "calc(100% - 24px)",
        width: 320,
        p: 1.5,
        pr: 5,
      }}
    >
      <IconButton
        size="small"
        aria-label={intl.formatMessage({ id: "archive.globePointClose" })}
        onClick={onClose}
        sx={{ position: "absolute", top: 4, right: 4 }}
      >
        <Close fontSize="small" />
      </IconButton>
      <Stack spacing={0.5}>
        {point.item ? (
          <>
            <Typography variant="subtitle2">{point.item.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              <FormattedMessage id={`kind.${point.item.kind}`} />
              {building ? (
                <>
                  {" · "}
                  <FormattedMessage id={building} />
                </>
              ) : null}
            </Typography>
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {building ? <FormattedMessage id={building} /> : null}
          </Typography>
        )}
        <Typography variant="body2" color="text.secondary">
          <FormattedMessage
            id="archive.globePointCoordinates"
            values={{ lat: place(point.lat), lon: place(point.lon) }}
          />
        </Typography>
        {point.href ? (
          <Box>
            <Button
              component={LocalLink}
              href={point.href}
              size="small"
              variant="contained"
            >
              <FormattedMessage id="archive.globePointOpen" />
            </Button>
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage id="archive.globePointNone" />
          </Typography>
        )}
      </Stack>
    </Paper>
  );
}

// The globe of one planet of the catalog, picked from a list; the pick lives in
// the address (`?planet=`), so a planet's page links to its globe.
function Finder(props: { planets: GlobePlanet[]; planet: string | null }) {
  const { planets } = props;
  const router = useLocalRouter();
  const intl = useIntl();
  const planet =
    planets.find((one) => one.id === props.planet) ?? planets[0] ?? null;
  const client = useGlobeClient();
  const seed = planet?.locator ?? null;
  const asked = usePlanet(client, seed);
  // The graphics switch: the most samples a pixel side `globeFace` takes (the generator's docs/planet/globe.md).
  // Medium first; the reader may raise it for detail or lower it to draw faster (the owner, 2026-11-24).
  const [samples, setSamples] = useState<Samples>(QUALITY.medium);
  // Every switch of the toolbar on first, the quality medium (the owner, 2026-11-29): day and night, clouds, filter.
  const [night, setNight] = useState(true);
  const [cloudy, setCloudy] = useState(true);
  const [filtered, setFiltered] = useState(true);
  const markers = useMemo<PointMarker[]>(
    () =>
      (planet?.points ?? []).map((point) => {
        const building = BUILDING_LABEL[point.building];
        return {
          layer: "points",
          lat: point.lat,
          lon: point.lon,
          title:
            point.item?.name ??
            (building ? intl.formatMessage({ id: building }) : undefined),
          dot: point.href ? DOT : DOT_BARE,
          point,
        };
      }),
    [planet, intl],
  );
  // The clicked point, kept with its planet so another planet opens with none.
  const [picked, setPicked] = useState<{
    planet: string;
    point: GlobePoint;
  } | null>(null);
  const shown = picked && picked.planet === planet?.id ? picked.point : null;
  return (
    <Stack spacing={2}>
      <Autocomplete
        options={planets}
        value={planet}
        getOptionLabel={(option) => option.name}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        disableClearable
        onChange={(_event, value) =>
          router.replace(`${toolPath("planet-globe")}?planet=${value.id}`, {
            scroll: false,
          })
        }
        renderInput={(params) => (
          <TextField
            {...params}
            label={intl.formatMessage({ id: "archive.globePlanet" })}
          />
        )}
      />
      <Box
        sx={{
          position: "relative",
          height: { xs: 360, sm: 520 },
          // Space at once, while three.js and the planet still load.
          bgcolor: SPACE,
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        {client && asked ? (
          <Globe
            background={SPACE}
            sun={night ? SUN : null}
            markers={markers}
            onMarkerClick={(marker) => {
              if (planet) {
                setPicked({
                  planet: planet.id,
                  point: (marker as PointMarker).point,
                });
              }
            }}
          >
            {/* `asked` is kept in state, so its palette stays the same array until the planet changes. */}
            <Tiles
              client={client}
              seed={asked.seed}
              palette={asked.palette}
              maxDepth={asked.maxDepth}
              samples={samples}
            />
            {asked.clouds.length > 0 ? (
              <CloudShell
                values={asked.clouds}
                map={CLOUD_MAP}
                normal={CLOUD_NORMAL}
                light={[
                  asked.air[LIGHT_AT],
                  asked.air[LIGHT_AT + 1],
                  asked.air[LIGHT_AT + 2],
                ]}
                visible={cloudy}
              />
            ) : null}
            <Halo values={asked.air} />
            {asked.filter >= 0 ? (
              <Filter
                url={`${FILTERS}/${asked.filter}.png`}
                size={SMALL_FILTERS.includes(asked.filter) ? 16 : 32}
                visible={filtered}
              />
            ) : null}
            {/* The map's own controls, the package's toolbar, day and night first (the owner, 2026-11-24 and
                2026-11-29). */}
            <Toolbar>
              <DayNight
                value={night}
                onChange={setNight}
                labels={{
                  day: intl.formatMessage({ id: "archive.globeAlwaysDay" }),
                  dayNight: intl.formatMessage({ id: "archive.globeDayNight" }),
                }}
              />
              {asked.clouds.length > 0 ? (
                <CloudSwitch
                  value={cloudy}
                  onChange={setCloudy}
                  labels={{
                    hidden: intl.formatMessage({
                      id: "archive.globeCloudsHidden",
                    }),
                    shown: intl.formatMessage({
                      id: "archive.globeCloudsShown",
                    }),
                  }}
                />
              ) : null}
              {/* The planet's screen filter, third (the owner, 2026-11-29). */}
              <FilterSwitch
                value={filtered}
                onChange={setFiltered}
                labels={{
                  off: intl.formatMessage({ id: "archive.globeFilterOff" }),
                  on: intl.formatMessage({ id: "archive.globeFilterOn" }),
                }}
              />
              {/* One HQ button whose levels drop to the left (the owner, 2026-11-29). */}
              <Quality
                value={samples}
                onChange={setSamples}
                labels={{
                  quality: intl.formatMessage({ id: "archive.globeGraphics" }),
                  high: intl.formatMessage({ id: "archive.globeHigh" }),
                  medium: intl.formatMessage({ id: "archive.globeMedium" }),
                  low: intl.formatMessage({ id: "archive.globeLow" }),
                }}
              />
            </Toolbar>
          </Globe>
        ) : (
          // The planet's palette and radius are still on their way; the package's own spinner takes over once
          // it draws.
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress sx={{ color: "grey.500" }} />
          </Box>
        )}
        {shown ? (
          <PointCard point={shown} onClose={() => setPicked(null)} />
        ) : null}
      </Box>
      <Typography variant="body2" color="text.secondary">
        <FormattedMessage id="archive.globeNote" />
      </Typography>
    </Stack>
  );
}

export function PlanetGlobe(props: {
  html: string;
  planets: GlobePlanet[];
  planet: string | null;
}) {
  const { planets, planet } = props;
  return (
    <Article
      html={props.html}
      widgets={{ finder: () => <Finder planets={planets} planet={planet} /> }}
    />
  );
}
