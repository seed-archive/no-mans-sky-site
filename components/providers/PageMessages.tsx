import { MessagesProvider } from "@seed-archive/ui/localization";
import type { PropsWithChildren } from "react";

import { messagesOf } from "@/lib/i18n";
import { pageLanguage } from "@/lib/i18n/page";
import { pickMessages, ROUTE_MESSAGES } from "@/lib/i18n/route-messages";

export interface IPageMessagesProps {
  // The page's path without its language, its key in `ROUTE_MESSAGES`.
  route: string;
}

// A page's own messages for its client parts, read on the server in the page's
// language and merged into the layout's by the shared `MessagesProvider`: only
// what `ROUTE_MESSAGES` lists for the page reaches the browser beyond the
// shell's.
export async function PageMessages({
  route,
  children,
}: PropsWithChildren<IPageMessagesProps>) {
  const language = await pageLanguage();
  const messages = pickMessages(
    await messagesOf(language),
    ROUTE_MESSAGES[route],
  );
  return <MessagesProvider messages={messages}>{children}</MessagesProvider>;
}
