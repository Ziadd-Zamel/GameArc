import { getTranslations } from "next-intl/server";

import { getPublicSettings } from "@/lib/api/settings.api";
import { storeContact } from "@/lib/store-contact";

import AnnouncementBar from "./announcement-bar";
import HeaderActions from "./header-actions";
import LinksBar from "./links-bar";
import Logo from "./logo";
import MainBar from "./main-bar";
import PhoneBar from "./phone-bar";
import PhoneSettingsBar from "./phone-settings-bar";
import MobileSearch from "./mobile-search";
import StickyBar from "./sticky-bar";

/*
 * The store header, three parts (the approved design, built like Acwady's header):
 *  1. the lime announcement strip: the store settings' announcement, or the standing line, with "learn more";
 *  (phones only: a slim row with language and light/dark, PhoneSettingsBar)
 *  2. the navy bar: on phones its own PhoneBar (logo on the left, search and Log in); from md logo | search | Log in;
 *  3. the white page links row (Home, Store, Categories).
 * A sticky copy of the navy bar alone (logo, search icon, actions) slides in once the page scrolls.
 */
export default async function Header({ games }: { games: boolean }) {
  const t = await getTranslations("Store.header");
  const result = await getPublicSettings();
  const announcement = result.ok ? result.data.announcement : null;
  // The dashboard number, or the store fallback (lib/store-contact)
  const whatsapp = storeContact(result.ok ? result.data : null).whatsapp?.shown;
  // The store settings' announcement when set, otherwise the store's standing line
  const text = announcement?.text || t("announcement");
  const href = announcement?.url || "/delivery";

  return (
    <header>
      <AnnouncementBar
        text={text}
        short={announcement?.text ? undefined : t("announcementShort")}
        href={href}
        about={announcement?.url ? text : t("announcementAbout")}
      />
      <PhoneSettingsBar whatsapp={whatsapp} />

      <PhoneBar />
      <MainBar />

      <LinksBar games={games} />

      <StickyBar>
        <PhoneBar />
        <div className="hidden w-full bg-navy md:block dark:bg-surface">
          <div className="container-page flex items-center justify-between gap-3 py-2.5">
            <Logo />
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <MobileSearch />
              <HeaderActions />
            </div>
          </div>
        </div>
      </StickyBar>
      {/* The first paint waits for this (app/[locale]/layout.tsx) */}
      <span id="header-end" hidden />
    </header>
  );
}
