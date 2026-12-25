import type * as React from "react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { cn } from "cn";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import ReloadPage from "@/components/features/catalogue/reload-page";
import { Link } from "@/i18n/navigation";
import { getPublicSettings } from "@/lib/api/settings.api";
import { getStorePage } from "@/lib/api/store-page.api";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildInfoPageJsonLd } from "@/lib/meta/json-ld/schema";
import catchError from "@/lib/utils/catch-error";
import { preparePageHtml } from "@/lib/utils/page-html";

import PageSections from "./page-sections";

/*
 * A store text page (about, terms, privacy, refund, delivery, contact), all from the dashboard
 * (GET /store/pages/:key). Shared by the pages of this route group.
 *  - A light title band: breadcrumbs, the page name, and the page's own description when the dashboard gives one.
 *  - The text, styled for reading (headings, lists, tables that scroll sideways on phones, links).
 *  - "On this page": the page's headings. Phones: a folding card (kit Accordion, compact) above the text.
 *    From lg: a sticky side column, with the other pages under it.
 *  - Structured data: the page (AboutPage, ContactPage or WebPage) and its breadcrumbs.
 *  - `before` and `after` put extra content around the text (the contact page's ways to reach us, and its form).
 * A page with no text is a 404; any other failure keeps the last good page.
 */
const PAGE_ORDER: StorePageKey[] = ["about", "contact", "delivery", "terms", "privacy", "refund"];

const ARTICLE = cn(
  "min-w-0 text-[15px] leading-[1.9] text-fg-body sm:text-[16px]",
  "[&>*+*]:mt-4 [&_p]:text-pretty",
  "[&_h2]:mt-10 [&_h2]:scroll-mt-28 [&_h2]:text-[20px] [&_h2]:leading-snug [&_h2]:font-bold [&_h2]:text-fg-strong lg:[&_h2]:text-[24px] [&_h2:first-child]:mt-0",
  "[&_h3]:mt-6 [&_h3]:text-[16px] [&_h3]:font-bold [&_h3]:text-fg-strong",
  "[&_strong]:font-bold [&_strong]:text-fg-strong [&_em]:text-fg-muted",
  "[&_ul]:list-disc [&_ol]:list-decimal [&_ul,&_ol]:space-y-2 [&_ul,&_ol]:ps-6 [&_li]:ps-1 [&_li::marker]:text-fg-muted",
  "[&_a]:font-bold [&_a]:text-accent-text [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a:hover]:decoration-2",
  "[&_[data-table]]:overflow-x-auto [&_[data-table]]:rounded-[16px] [&_[data-table]]:ring-1 [&_[data-table]]:ring-line-subtle",
  "[&_table]:w-full [&_table]:border-collapse [&_table]:text-[14px] [&_table]:leading-6",
  "[&_th]:bg-field-panel [&_th]:px-4 [&_th]:py-3 [&_th]:text-start [&_th]:font-bold [&_th]:text-fg-strong",
  // Phones: a table's rows become small cards, each cell under its column's name (data-label, from preparePageHtml)
  "max-sm:[&_[data-table]]:rounded-none max-sm:[&_[data-table]]:ring-0 max-sm:[&_thead]:sr-only max-sm:[&_tbody]:flex max-sm:[&_tbody]:flex-col max-sm:[&_tbody]:gap-3 max-sm:[&_table]:block max-sm:[&_tbody_tr]:flex max-sm:[&_tbody_tr]:flex-col max-sm:[&_tbody_tr]:gap-2 max-sm:[&_tbody_tr]:rounded-[16px] max-sm:[&_tbody_tr]:bg-surface max-sm:[&_tbody_tr]:p-4 max-sm:[&_tbody_tr]:ring-1 max-sm:[&_tbody_tr]:ring-line-subtle",
  "max-sm:[&_td]:border-0! max-sm:[&_td]:p-0! max-sm:[&_td:first-child]:text-[16px] max-sm:[&_td:first-child]:font-bold max-sm:[&_td:first-child]:text-fg-strong max-sm:[&_td:not(:first-child)]:before:block max-sm:[&_td:not(:first-child)]:before:text-[12px] max-sm:[&_td:not(:first-child)]:before:font-bold max-sm:[&_td:not(:first-child)]:before:text-fg-muted max-sm:[&_td:not(:first-child)]:before:content-[attr(data-label)]",
  "[&_td]:border-t [&_td]:border-line-subtle [&_td]:px-4 [&_td]:py-3 [&_td]:align-top",
);

export default async function InfoPage({
  pageKey,
  before,
  after,
}: {
  pageKey: StorePageKey;
  before?: React.ReactNode;
  after?: React.ReactNode;
}) {
  // Translation
  const t = await getTranslations("Store.page");
  const tf = await getTranslations("Store.footer");
  const locale = await getLocale();

  // Page data and the store settings (which pages have text)
  const [[page, error], settings] = await Promise.all([
    catchError(() => getStorePage(pageKey)),
    getPublicSettings(),
  ]);

  // No text for this page
  if (error?.status === 404) notFound();
  // A failed refresh keeps the last good page; a build runs without the API (see the home page)
  if (error && process.env.NEXT_PHASE !== "phase-production-build") throw error;

  // Linked pages: the ones with text (the settings list them); the current one always shows
  const published = settings.ok ? settings.data.pages : PAGE_ORDER;
  const listed = PAGE_ORDER.filter((k) => k === pageKey || published.includes(k));
  const others = listed.filter((k) => k !== pageKey);

  // Page content
  const title = tf(`pages.${pageKey}`);
  const raw = page ? (page.content ?? "") : "";
  const { html, sections } = preparePageHtml(raw, locale);
  const description = page ? (page.metaDescription ?? "") : "";

  // Structured data
  const schema = page
    ? buildInfoPageJsonLd({
        key: pageKey,
        locale,
        name: title,
        description: description || null,
        updatedAt: page.updatedAt,
        homeName: tf("home"),
      })
    : null;

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {schema ? <JsonLd data={schema} /> : null}

      {/* Title band */}
      <div className="w-full border-b border-line-subtle bg-surface dark:bg-raised">
        <div className="container-page flex flex-col gap-3 py-5 lg:py-7">
          <Breadcrumb aria-label={t("breadcrumb")}>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">{tf("home")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="max-sm:hidden" />
              <BreadcrumbItem className="max-sm:hidden">
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="text-[24px] leading-tight font-bold text-fg-strong lg:text-[32px]">{title}</h1>
          {description ? (
            <p className="max-w-[42rem] text-[15px] leading-7 text-fg-muted">{description}</p>
          ) : null}
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12 lg:py-12">
        <div className="flex min-w-0 flex-col gap-8">
          {before}

          {/* Error state */}
          {error ? (
            <ReloadPage />
          ) : (
            <>
              {/* On this page (phones) */}
              {sections.length > 1 ? (
                <Accordion
                  type="single"
                  collapsible
                  variant="compact"
                  className="rounded-[16px] bg-surface px-2 ring-1 ring-line-subtle lg:hidden dark:bg-raised"
                >
                  <AccordionItem value="toc">
                    <AccordionTrigger level={2}>{t("onThisPage")}</AccordionTrigger>
                    <AccordionContent>
                      <PageSections sections={sections} />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              ) : null}

              {/* The text (HTML cleaned by the API when it was saved) */}
              <article dir="auto" className={ARTICLE} dangerouslySetInnerHTML={{ __html: html }} />
            </>
          )}

          {after}

          {/* Other pages (phones) */}
          <nav
            aria-label={t("related")}
            className="flex flex-col gap-3 border-t border-line-subtle pt-6 lg:hidden"
          >
            <p className="text-[13px] font-bold text-fg-muted">{t("related")}</p>
            <ul className="flex flex-wrap gap-2">
              {others.map((k) => (
                <li key={k}>
                  <Link
                    href={`/${k}`}
                    className="inline-flex h-9 items-center rounded-full bg-surface px-4 text-[13px] font-bold text-fg-strong no-underline ring-1 ring-line-subtle outline-none transition-colors hover:bg-hover focus-visible:ring-2 focus-visible:ring-focus-ring dark:bg-raised"
                  >
                    {tf(`pages.${k}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Side column (from lg): on this page, then the other pages */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-6">
            {page && sections.length > 1 ? (
              <div className="flex flex-col gap-3">
                <p className="text-[13px] font-bold text-fg-muted">{t("onThisPage")}</p>
                <PageSections sections={sections} />
              </div>
            ) : null}
            <nav
              aria-label={t("related")}
              className="flex flex-col gap-2 rounded-[18px] bg-surface p-2 ring-1 ring-line-subtle dark:bg-raised"
            >
              {listed.map((k) => (
                <Link
                  key={k}
                  href={`/${k}`}
                  aria-current={k === pageKey ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center rounded-[12px] px-3 text-[14px] no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus-ring",
                    k === pageKey ? "bg-lime font-bold text-navy" : "font-medium text-fg-body hover:bg-hover",
                  )}
                >
                  {tf(`pages.${k}`)}
                </Link>
              ))}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
}
