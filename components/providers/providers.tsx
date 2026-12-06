"use client";

import { PropsWithChildren } from "react";
import type { NestedMessages } from "@seed-archive/ui/localization";
import type { MenuItem } from "@seed-archive/ui/menu";
import { Providers as SharedProviders } from "@seed-archive/ui/providers";

import {
  ArchiveShell,
  type FooterLink,
} from "@/components/archive/ArchiveShell";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ReactQueryClientProvider } from "@/components/providers/ReactQueryClientProvider";
import { getBrowserSupabase } from "@/lib/db/supabase.browser";
import type { Language } from "@/lib/i18n/languages";

export interface ProvidersProps {
  language: Language;
  messages: NestedMessages;
  menu: MenuItem[];
  guides: FooterLink[];
  gameVersion: string;
}

export const Providers = (props: PropsWithChildren<ProvidersProps>) => {
  const { children, language, messages, menu, guides, gameVersion } = props;

  return (
    <ReactQueryClientProvider>
      <SharedProviders
        i18n={{ [language]: messages } as Record<Language, NestedMessages>}
        defaultLanguage={language}
        getSupabase={getBrowserSupabase}
        googleClientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
      >
        <LanguageProvider language={language}>
          <ArchiveShell menu={menu} guides={guides} gameVersion={gameVersion}>
            {children}
          </ArchiveShell>
        </LanguageProvider>
      </SharedProviders>
    </ReactQueryClientProvider>
  );
};
