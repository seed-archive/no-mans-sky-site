"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import GlobalStyles from "@mui/material/GlobalStyles";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import NextLink from "@/components/archive/LocalLink";
import { BAR_HEIGHT, type MenuItem, SiteHeader } from "@seed-archive/ui/menu";
import type { PropsWithChildren, ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

import { HeaderLanguages } from "@/components/archive/HeaderLanguages";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PAGE_KINDS } from "@/lib/archive/kinds";
import { kindPath, toolPath } from "@/lib/archive/paths";
import { TOOLS } from "@/lib/archive/tools";
import { QUESTS_PATH, questPath } from "@/lib/archive/guides";
import { localPath } from "@/lib/i18n/languages";

// `portal` marks a page of the domain's root (the shared legal pages): a plain link,
// since next/link would add this section's prefix, in the page's language, as
// the portal's pages carry it too (D20).
type Column = {
  title: ReactNode;
  links: { href: string; label: ReactNode; portal?: boolean }[];
};

// The quest pages the footer names by slug and message id, so this client
// component does not load the guides' data for their titles.
const FOOTER_QUESTS = [
  ["puzzles", "archive.puzzleAnswers"],
  ["the-artemis-path", "archive.artemisPath"],
  ["the-atlas-path", "archive.atlasPath"],
  ["starbirth", "archive.starbirth"],
] as const;

// The sections in plain links, one column each, so a crawler reaches what the
// menus hold: these before the guides' column, which the server gives
// (`footerGuides`), and the rest after it.
const BEFORE_GUIDES: Column[] = [
  {
    title: <FormattedMessage id="archive.game" />,
    links: [
      { href: "/about", label: <FormattedMessage id="archive.about" /> },
      {
        href: "/privacy",
        label: <FormattedMessage id="archive.privacy" />,
        portal: true,
      },
      {
        href: "/terms",
        label: <FormattedMessage id="archive.terms" />,
        portal: true,
      },
      {
        href: "/release-notes",
        label: <FormattedMessage id="archive.releaseNotes" />,
        portal: true,
      },
      // Donations live on one page of the portal (the owner, 2026-11-24).
      {
        href: "/support",
        label: <FormattedMessage id="archive.support" />,
        portal: true,
      },
      {
        href: "/game-bugs",
        label: <FormattedMessage id="archive.gameBugs" />,
      },
    ],
  },
  {
    title: <FormattedMessage id="archive.browse" />,
    links: PAGE_KINDS.map((kind) => ({
      href: kindPath(kind),
      label: <FormattedMessage id={`kinds.${kind}`} />,
    })),
  },
];

const AFTER_GUIDES: Column[] = [
  // The Quests section: the puzzle answers and the main story chains, then the
  // section's own page with every quest (the owner, 2026-11-14).
  {
    title: <FormattedMessage id="archive.quests" />,
    links: [
      ...FOOTER_QUESTS.map(([slug, id]) => ({
        href: questPath(slug),
        label: <FormattedMessage id={id} />,
      })),
      { href: QUESTS_PATH, label: <FormattedMessage id="archive.allQuests" /> },
    ],
  },
  {
    title: <FormattedMessage id="archive.tools" />,
    links: TOOLS.map((tool) => ({
      href: toolPath(tool.slug),
      label: <FormattedMessage id={tool.id} />,
    })),
  },
];

// Air between the sticky bar and an anchor scrolled under it, pixels (our own choice).
const ANCHOR_GAP = 8;

// A link of the footer the server built, its label in the page's language.
export type FooterLink = { href: string; label: string };

export interface IArchiveShellProps {
  // The section's menu (`siteMenu`), built on the server in the page's language.
  menu: MenuItem[];
  // The guides' column of the footer (`footerGuides`) and the game version the
  // data comes from, read on the server so no data file reaches the browser.
  guides: FooterLink[];
  gameVersion: string;
}

export function ArchiveShell({
  menu,
  guides,
  gameVersion,
  children,
}: PropsWithChildren<IArchiveShellProps>) {
  const language = useLanguage();
  const intl = useIntl();
  const columns: Column[] = [
    ...BEFORE_GUIDES,
    {
      title: <FormattedMessage id="archive.statistics" />,
      links: guides,
    },
    ...AFTER_GUIDES,
  ];
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
      }}
    >
      {/* Every anchor scrolls below the sticky bar, whatever element it names. */}
      <GlobalStyles
        styles={(theme) => ({
          html: {
            scrollPaddingTop: BAR_HEIGHT.xs + ANCHOR_GAP,
            [theme.breakpoints.up("sm")]: {
              scrollPaddingTop: BAR_HEIGHT.sm + ANCHOR_GAP,
            },
          },
        })}
      />
      {/* The portal's name is a plain link to the domain's root, another zone. */}
      <SiteHeader
        name={intl.formatMessage({ id: "archive.game" })}
        home={localPath(language, "/")}
        portal={`/${language}`}
        menu={menu}
        actions={<HeaderLanguages />}
        account={[
          {
            label: intl.formatMessage({ id: "archive.yourLikes" }),
            href: localPath(language, "/likes"),
          },
        ]}
        menuTour="menu"
      />
      <Container component="main" sx={{ py: 4, flexGrow: 1 }}>
        {children}
      </Container>
      <Box
        component="footer"
        sx={{ borderTop: 1, borderColor: "divider", py: 4 }}
      >
        <Container
          component="nav"
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, 1fr)",
              sm: "repeat(3, 1fr)",
              md: "repeat(5, 1fr)",
            },
            columnGap: 3,
            rowGap: 3,
          }}
        >
          {columns.map((column, index) => (
            <Stack key={index} spacing={0.75}>
              <Typography variant="subtitle2" component="h2">
                {column.title}
              </Typography>
              {column.links.map((link) => (
                <Link
                  key={link.href}
                  component={link.portal ? "a" : NextLink}
                  href={link.portal ? `/${language}${link.href}` : link.href}
                  color="text.secondary"
                  variant="body2"
                  underline="hover"
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          ))}
        </Container>
        {/* The game version the section's data comes from (the owner, 2026-11-28), written by the generator. */}
        <Container sx={{ mt: 3 }}>
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage
              id="archive.gameVersion"
              values={{ version: gameVersion }}
            />
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
