"use client";

import { Languages, Moon, Sun } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";

import { WhatsappIcon } from "../brand-icons";
import { applyTheme, useIsDark } from "./theme-switch";

/*
 * Phones only (below md): a slim light row.
 *  - At the start (right in Arabic): a round green WhatsApp button (the footer's look) to the store's number (the store settings,
 *    or the fallback in lib/store-contact).
 *  - At the end (left in Arabic): the language and light/dark as small outlined pills.
 * From md the language and light/dark live in the navy bar's grouped control instead.
 */
const pill =
  "inline-flex h-8 flex-none items-center justify-center gap-1.5 rounded-full border border-line-subtle bg-surface text-[12px] font-bold text-fg-strong no-underline outline-none transition-colors hover:bg-hover focus-visible:ring-2 focus-visible:ring-focus-ring";

export default function PhoneSettingsBar({ whatsapp }: { whatsapp?: string | null }) {
  const t = useTranslations("Store.header");
  const tf = useTranslations("Store.footer");
  const locale = useLocale();
  const pathname = usePathname();
  const dark = useIsDark();
  const other = locale === "ar" ? "en" : "ar";
  const waNumber = whatsapp?.replace(/\D/g, "");

  return (
    <div className="container-page flex items-center gap-2 border-b border-line-subtle bg-page py-1.5 max-[359px]:px-3 md:hidden dark:bg-raised">
      {waNumber ? (
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={tf("whatsapp")}
          className="inline-flex size-8 flex-none items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_6px_16px_-8px_rgb(0_0_0/0.6)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          {/* The same green WhatsApp disc as the footer */}
          <WhatsappIcon className="size-[18px]" />
        </a>
      ) : null}
      <div className="ms-auto flex items-center gap-2">
        <Link href={pathname} locale={other} lang={other} className={`${pill} px-3`}>
          <Languages aria-hidden className="size-3.5 text-fg-muted" />
          {other === "en" ? "English" : "العربية"}
        </Link>
        <button
          type="button"
          onClick={() => applyTheme(!dark)}
          aria-pressed={dark}
          className={`${pill} cursor-pointer px-3`}
        >
          {dark ? (
            <Sun aria-hidden className="size-3.5 text-fg-muted" />
          ) : (
            <Moon aria-hidden className="size-3.5 text-fg-muted" />
          )}
          {dark ? t("lightMode") : t("darkMode")}
        </button>
      </div>
    </div>
  );
}
