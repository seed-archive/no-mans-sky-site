// A guide's page is /guides/<slug>: a group of the guides menu is a divider in
// the menu and on /guides only, with no page and no segment in the address (the
// owner, 2026-12-06; the portal's docs/seo.md, A group is a divider only). The
// text of the pages links a guide by the same path.
export function guidePath(slug: string) {
  return `/guides/${slug}`;
}

// Quests is a section of its own beside the Guides (the owner, 2026-11-08): its
// contents page at /quests and each quest at /quests/<slug>. The paths stand
// here, beside the guides' paths, so the header and the footer reach them
// without the pages' data.
export const QUESTS_PATH = "/quests";

export function questPath(slug: string) {
  return `${QUESTS_PATH}/${slug}`;
}
