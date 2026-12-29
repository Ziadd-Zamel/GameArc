import { getTranslations } from "next-intl/server";

import { storeLinks } from "@/components/features/layout/store-links";
import { getPublicSettings } from "@/lib/api/settings.api";
import { storeContact } from "@/lib/store-contact";

import FooterBar from "./footer-bar";
import FooterBrand from "./footer-brand";
import FooterHelp from "./footer-help";
import FooterLinks, { type FooterLinkGroup } from "./footer-links";

/*
 * The store footer, phone first.
 *  - The logo, one line about the store and the social links (brand-coloured round buttons).
 *  - The support card: one row per way to reach us (WhatsApp, email, phone once set) and a link to the contact page.
 *  - Link groups: Shop, Help, Policies. They fold on phones so the footer stays short, and stand as columns from md.
 *    Text pages appear only when the dashboard has given them text (settings.pages).
 *  - The closing bar: copyright and the payment methods (Vodafone Cash, Orange Cash, InstaPay).
 * Contacts and social links come from storeContact (dashboard settings, or the fallbacks in lib/store-contact).
 * On a product page it keeps room at its end for the buy bar: main:has(), never body:has(), with which the browser
 * restyles the whole page each time anything is added to the body (over ten times while a page loads).
 * Phones: brand, support card, links. md: brand and card side by side, links under. lg: brand | links | card.
 */
const HELP_PAGES: StorePageKey[] = ["about", "contact", "delivery"];
const POLICY_PAGES: StorePageKey[] = ["terms", "privacy", "refund"];

export default async function Footer({ games }: { games: boolean }) {
  const t = await getTranslations("Store.footer");
  const tp = await getTranslations("Store.page");
  const tn = await getTranslations("Store.nav");
  const th = await getTranslations("Store.header");
  const result = await getPublicSettings();
  const settings = result.ok ? result.data : null;
  const pages = settings?.pages ?? [];
  const page = (key: StorePageKey) => ({ href: `/${key}`, label: t(`pages.${key}`) });

  const groups: FooterLinkGroup[] = [
    {
      title: t("shopTitle"),
      links: [...storeLinks(games).map(({ href, key }) => ({ href, label: tn(key) }))],
    },
    {
      title: t("helpTitle"),
      links: [{ href: "/faq", label: t("faq") }, ...HELP_PAGES.filter((k) => pages.includes(k)).map(page)],
    },
    { title: t("policiesTitle"), links: POLICY_PAGES.filter((k) => pages.includes(k)).map(page) },
  ];
  const contact = storeContact(settings);
  const storeName = settings?.storeName || "GameArc";

  return (
    <footer className="w-full bg-navy text-white [main:has([data-buy-bar])~&]:pb-[76px] dark:bg-surface">
      <div className="container-page flex flex-col gap-8 pt-10 pb-6 lg:pt-14">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)_minmax(0,1.1fr)] lg:gap-12">
          <FooterBrand
            description={t("tagline")}
            homeLabel={th("home")}
            social={contact.social}
            followLabel={tp("follow")}
          />
          <div className="order-last md:col-span-2 lg:order-none lg:col-span-1 lg:pt-1">
            <FooterLinks label={t("importantLinks")} groups={groups} />
          </div>
          <FooterHelp
            contact={contact}
            labels={{
              title: t("helpCardTitle"),
              text: t("helpCardText"),
              whatsapp: t("whatsapp"),
              callUs: t("callUs"),
              email: t("email"),
              allWays: tp("allWays"),
            }}
          />
        </div>
        <FooterBar
          copyright={`© ${new Date().getFullYear()} ${storeName}. ${t("rights")}`}
          paymentLabel={t("paymentMethods")}
        />
      </div>
    </footer>
  );
}
