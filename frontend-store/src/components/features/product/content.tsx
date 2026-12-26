"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { KeyValue, KeyValueRow } from "@/components/ui/key-value";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { htmlToPlainText } from "@/lib/utils/page-html";

/*
 * Product content (from the old commerce kit), fed by the product's real structured content (description, steps,
 * FAQs). Plain text only: no HTML is ever injected. Never write game instructions that the catalogue didn't give.
 *  - About: "plain" (default, approved) a section with the text; "rich" paragraphs from blank lines and "•" lines as
 *    a list; "intro" the short line under a product name.
 *  - HowTo: "numbered" (default, approved) numbered steps; "list" and "timeline" the compact step lists.
 *  - Faq: "panel" (default, approved) the kit accordion, first answer open; "compact" a titled accordion, all closed.
 *  - ProductInfo: About, HowTo and Faq under the kit Tabs (approved) or stacked; a long description folds.
 *  - ProductInfoSummary, GameInfo: key facts about the product or the game.
 */
const h2 = "mb-3.5 font-heading text-[20px] leading-[1.3] font-bold text-fg-strong";
const h3 = "mb-3 font-heading text-[22px] font-bold text-fg-strong";

function About({
  text,
  heading = true,
  variant = "plain",
}: {
  text: string;
  heading?: boolean;
  variant?: "plain" | "rich" | "intro" | "article";
}) {
  const t = useTranslations("Store");
  if (variant === "article") {
    // The product page: the first paragraph is the lead, the rest reads in full (nothing folded)
    // Some imported descriptions still carry HTML tags: show their words only (never the markup)
    const plain = htmlToPlainText(text);
    const [lead, ...rest] = plain.split(/\n{2,}/);
    return (
      <section aria-label={t("about")} className="flex flex-col gap-4">
        <p dir="auto" className="text-[16px] leading-[1.85] font-semibold text-fg-strong sm:text-[17px]">
          {lead}
        </p>
        {rest.map((p, i) => (
          <p
            key={i}
            dir="auto"
            className="text-[15px] leading-[1.9] whitespace-pre-line text-fg-body sm:text-[16px]"
          >
            {p}
          </p>
        ))}
      </section>
    );
  }
  if (variant === "intro")
    return (
      <p dir="auto" className="text-[16px] leading-[1.8] text-fg-body">
        {text}
      </p>
    );
  if (variant === "rich")
    return (
      <div className="flex flex-col gap-3 text-[14px] leading-[1.85] text-fg-body">
        {text.split(/\n{2,}/).map((b, i) => {
          const lines = b.split("\n");
          const bullets = lines.filter((l) => l.trim().startsWith("•"));
          if (bullets.length && bullets.length === lines.length - 1)
            return (
              <div key={i}>
                <p>{lines[0]}</p>
                <ul className="mt-1.5 list-disc ps-5">
                  {bullets.map((l, j) => (
                    <li key={j}>{l.replace(/^\s*•\s*/, "")}</li>
                  ))}
                </ul>
              </div>
            );
          return <p key={i}>{b}</p>;
        })}
      </div>
    );
  return (
    <section aria-label={heading ? undefined : t("about")}>
      {heading ? <h2 className={h2}>{t("about")}</h2> : null}
      <p dir="auto" className="max-w-[75ch] text-[15px] leading-[1.8] whitespace-pre-line text-fg-body">
        {text}
      </p>
    </section>
  );
}

function HowTo({
  steps,
  heading = true,
  variant = "numbered",
  title,
}: {
  steps: string[];
  heading?: boolean;
  variant?: "numbered" | "list" | "timeline";
  /** list, timeline: an optional title. */ title?: string;
}) {
  const t = useTranslations("Store");
  if (variant !== "numbered") {
    const timeline = variant === "timeline";
    return (
      <section aria-label={title}>
        {title ? <h3 className={h3}>{title}</h3> : null}
        <ol className="flex flex-col gap-2.5">
          {steps.map((s, i) => (
            <li
              key={i}
              className={cn(
                "flex items-start gap-3 text-[14px] leading-[1.7] text-fg-body",
                timeline &&
                  "relative pb-1.5 not-last:after:absolute not-last:after:start-[13.5px] not-last:after:top-8 not-last:after:-bottom-2 not-last:after:w-px not-last:after:bg-line-subtle",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-7 flex-none place-items-center rounded-full text-[13px] font-bold",
                  timeline ? "bg-lime text-navy" : "bg-navy text-white dark:bg-raised",
                )}
              >
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  return (
    <section aria-label={heading ? undefined : t("howTo")}>
      {heading ? <h2 className={h2}>{t("howTo")}</h2> : null}
      <ol className="flex flex-col gap-3">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3 text-[15px] leading-[1.6] text-fg-body">
            <span
              aria-hidden
              className="inline-grid size-[26px] flex-none place-items-center rounded-full bg-accent-subtle text-[13px] font-extrabold text-accent-text"
            >
              {i + 1}
            </span>
            <span dir="auto">{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Faq({
  faqs,
  heading = true,
  variant = "panel",
  title,
}: {
  faqs: { q: string; a: string }[];
  heading?: boolean;
  variant?: "panel" | "compact";
  /** compact: the section title. */ title?: string;
}) {
  const t = useTranslations("Store");
  const compact = variant === "compact";
  const name = title ?? t("faq");
  return (
    <section aria-label={heading && !compact ? undefined : name}>
      {compact ? <h3 className={h3}>{name}</h3> : heading ? <h2 className={h2}>{name}</h2> : null}
      <Accordion type="single" collapsible defaultValue={compact ? undefined : "q0"}>
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`q${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            {/* Closed answers stay in the HTML, for search engines (the product FAQPage lists them) */}
            <AccordionContent forceMount>
              <p dir="auto">{f.a}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

/** A long description shows its first paragraph and folds the rest (never cut mid-sentence). */
function FoldedAbout({ text, fold }: { text: string; fold: number }) {
  const t = useTranslations("Store");
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const cut = text.indexOf("\n\n");
  if (text.length <= fold || cut < 0) return <About text={text} heading={false} />;
  return (
    <div className="flex flex-col items-start gap-2">
      <About text={text.slice(0, cut)} heading={false} />
      <div id={id} hidden={!open}>
        <About text={text.slice(cut + 2)} heading={false} />
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] text-[14px] font-semibold text-accent-text outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring [&>svg]:size-4 [&>svg]:transition-transform aria-expanded:[&>svg]:rotate-180"
      >
        {open ? t("readLess") : t("readMore")}
        <ChevronDownIcon aria-hidden />
      </button>
    </div>
  );
}

function ProductInfo({
  about,
  steps,
  faqs,
  layout = "tabs",
  fold = 320,
  kind,
}: {
  about?: string;
  steps?: string[];
  faqs?: { q: string; a: string }[];
  layout?: "tabs" | "stacked";
  /** Characters after which the description folds. */
  fold?: number;
  /** A gift card's tabs speak of the card and redeeming it, not the game and topping up */
  kind?: ProductKind;
}) {
  const t = useTranslations("Store");
  const gift = kind === "GIFT_CARD";
  const parts = [
    about
      ? {
          value: "about",
          label: gift ? t("aboutCard") : t("about"),
          content:
            layout === "tabs" ? (
              <About text={about} variant="article" />
            ) : (
              <FoldedAbout text={about} fold={fold} />
            ),
        }
      : null,
    steps?.length
      ? {
          value: "how",
          label: gift ? t("howToRedeem") : kind === "STEAM_GAME" ? t("howToSteam") : t("howTo"),
          content: <HowTo steps={steps} heading={false} />,
        }
      : null,
    faqs?.length ? { value: "faq", label: t("faq"), content: <Faq faqs={faqs} heading={false} /> } : null,
  ].filter((p) => p !== null);
  if (!parts.length) return null;
  if (layout === "tabs")
    return (
      <Tabs defaultValue={parts[0].value} variant="underline">
        <TabsList
          aria-label={t("info")}
          className="justify-center gap-3! sm:gap-10!"
          moreLabels={{ start: t("infoMore.start"), end: t("infoMore.end") }}
        >
          {parts.map((p) => (
            <TabsTrigger key={p.value} value={p.value}>
              {p.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {parts.map((p) => (
          // Every panel is in the HTML (closed ones hidden), so search engines read the steps and the FAQ too
          <TabsContent key={p.value} value={p.value} forceMount className="pt-6">
            {p.content}
          </TabsContent>
        ))}
      </Tabs>
    );
  return (
    <div className="flex flex-col gap-7">
      {parts.map((p) => (
        <section key={p.value} aria-labelledby={`info-${p.value}`}>
          <h2 id={`info-${p.value}`} className={h2}>
            {p.label}
          </h2>
          {p.content}
        </section>
      ))}
    </div>
  );
}

/** Product information summary: category, type, regions, delivery, requirements. */
function ProductInfoSummary({
  rows,
  title,
}: {
  rows: { key: string; value: React.ReactNode }[];
  title: string;
}) {
  return (
    <section aria-label={title}>
      <h3 className={h3}>{title}</h3>
      <KeyValue>
        {rows.map((r) => (
          <KeyValueRow key={r.key} label={r.key}>
            {r.value}
          </KeyValueRow>
        ))}
      </KeyValue>
    </section>
  );
}

/** Game information: an optional artwork, publisher-neutral facts, short text. */
function GameInfo({
  title,
  facts,
  children,
  media,
}: {
  title: string;
  facts: { key: string; value: React.ReactNode }[];
  children?: React.ReactNode;
  media?: React.ReactNode;
}) {
  return (
    <section aria-label={title} className="flex flex-wrap items-start gap-[18px]">
      {media ? <div className="w-[120px] flex-none [&_img]:rounded-[14px]">{media}</div> : null}
      <div className="flex min-w-[220px] flex-1 flex-col gap-2.5">
        <h3 className="font-heading text-[22px] text-fg-strong">{title}</h3>
        <dl className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5">
          {facts.map((f) => (
            <div key={f.key} className="rounded-[12px] bg-hover px-3 py-2.5">
              <dt className="text-[12px] font-semibold text-fg-muted">{f.key}</dt>
              <dd className="mt-0.5 text-[14px] font-bold text-fg-strong">{f.value}</dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </section>
  );
}

export { About, Faq, GameInfo, HowTo, ProductInfo, ProductInfoSummary };
