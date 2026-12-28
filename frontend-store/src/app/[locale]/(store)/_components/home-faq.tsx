import { ChevronLeftIcon, HeadsetIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";

import { WhatsappIcon } from "@/components/features/layout/brand-icons";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { getPublicSettings } from "@/lib/api/settings.api";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildFaqJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import { storeContact } from "@/lib/store-contact";

/*
 * Home: common questions from the dashboard (StoreHome.faqs), as the kit's Accordion ("grouped": one card, one
 * question open at a time). The support card (a navy card: a WhatsApp button to the store's number and the contact
 * page) sits under the heading in a sticky column from lg, and under the questions on phones. The same questions and answers go to search engines as FAQPage structured data (only what is shown).
 * Hidden when the dashboard has no questions.
 */
export default async function HomeFaq({
  faqs,
  locale,
  heading = true,
}: {
  faqs: StoreFaq[];
  locale: string;
  /** false on /faq, where the page's title already says it */
  heading?: boolean;
}) {
  // Translation
  const t = await getTranslations("Store.home.faq");

  // Questions in the page's language (answers are plain text; blank lines start a new paragraph)
  const items = faqs
    .map((f) => ({ id: f.id, question: f.question ?? "", answer: f.answer ?? "" }))
    .filter((f) => f.question && f.answer);
  if (!items.length) return null;

  // The store's WhatsApp (dashboard number, or the store fallback)
  const settings = await getPublicSettings();
  const whatsapp = storeContact(settings.ok ? settings.data : null).whatsapp;
  const card = (className: string) => (
    <SupportCard
      className={className}
      title={t("moreTitle")}
      text={t("moreText")}
      whatsapp={whatsapp ? { href: whatsapp.href, label: t("whatsapp") } : null}
      contact={t("allWays")}
    />
  );

  return (
    <section
      aria-labelledby={heading ? "home-faq" : undefined}
      aria-label={heading ? undefined : t("title")}
      className="container-page render-later grid gap-6 py-9 sm:py-11 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-12 lg:py-14"
    >
      <JsonLd data={buildFaqJsonLd(absoluteUrl(locale, heading ? "" : "faq"), items)} />

      <div className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
        {heading ? <SectionHeading id="home-faq" title={t("title")} subtitle={t("subtitle")} /> : null}
        {card("hidden lg:flex")}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <Accordion type="single" collapsible variant="grouped" defaultValue={items[0].id}>
          {items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger level={heading ? undefined : 2}>
                <span dir="auto">{item.question}</span>
              </AccordionTrigger>
              {/* Every answer is in the HTML (closed ones hidden), matching the FAQPage data */}
              <AccordionContent forceMount>
                <div dir="auto" className="flex flex-col gap-3 text-[15px] leading-7 text-fg-body">
                  {item.answer
                    .split(/\n\s*\n/)
                    .filter(Boolean)
                    .map((p, i) => (
                      <p key={i}>{p.trim()}</p>
                    ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        {/* Phones: the support card under the questions */}
        {card("lg:hidden")}
      </div>
    </section>
  );
}

/* The support card: always the dark look (the .dark class switches its tokens) */
function SupportCard({
  className,
  title,
  text,
  whatsapp,
  contact,
}: {
  className?: string;
  title: string;
  text: string;
  whatsapp: { href: string; label: string } | null;
  contact: string;
}) {
  return (
    <div
      className={cn(
        "dark relative isolate flex flex-col gap-4 overflow-hidden rounded-[24px] bg-navy p-6 text-fg-strong shadow-[0_24px_48px_-28px_rgb(11_31_61/0.8)]",
        className,
      )}
    >
      {/* Soft depth, and the headset large and faint in the corner */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_100%_0%,rgb(46_111_214/0.22),transparent_60%)]"
      />
      <HeadsetIcon
        aria-hidden
        className="absolute -end-6 -bottom-8 -z-10 size-40 stroke-[1.25] text-white opacity-[0.05]"
      />

      <span className="inline-grid size-12 place-items-center rounded-[16px] bg-lime text-navy shadow-[0_10px_20px_-10px_rgb(182_230_45/0.6)]">
        <HeadsetIcon aria-hidden className="size-6" />
      </span>
      <div className="flex flex-col gap-1.5">
        <p className="font-heading text-[19px] leading-snug font-bold text-white">{title}</p>
        <p className="text-[14px] leading-6 text-white/70">{text}</p>
      </div>
      <div className="flex flex-col gap-2.5 pt-1">
        {whatsapp ? (
          <a
            href={whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#25d366] px-5 text-[15px] font-bold text-navy no-underline shadow-[0_10px_22px_-12px_rgb(37_211_102/0.9)] outline-none transition-colors hover:bg-[#1fbe5b] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <WhatsappIcon className="size-5" />
            {whatsapp.label}
          </a>
        ) : null}
        <Link
          href="/contact"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-5 text-[14px] font-bold text-white no-underline ring-1 ring-white/20 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-lime"
        >
          {contact}
          <ChevronLeftIcon aria-hidden className="size-4 ltr:rotate-180" />
        </Link>
      </div>
    </div>
  );
}
