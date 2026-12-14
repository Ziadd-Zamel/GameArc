"use client";

import type { ReactNode } from "react";
import { Accordion } from "@/components/ds/accordion";
import { Collapsible } from "@/components/ds/dialog";
import { KeyValue } from "@/components/ds/display";
import { Tabs } from "@/components/ds/tabs";
import { useStoreText } from "./copy";
import { usePdpText } from "./pdp";

/**
 * Product content, fed by the product's real structured content (description, steps, FAQs). Plain text only: no
 * HTML is ever injected. Styles: pdp.css (approved variants), storefront.css (ProductInfo), commerce.css (others).
 *
 * - About: "plain" (default, approved) a section with the text; "rich" paragraphs from blank lines and "•" lines as
 *   a list; "intro" the short line under a product name.
 * - HowTo: "numbered" (default, approved) numbered steps; "list" and "timeline" the compact step list.
 * - Faq: "panel" (default, approved) the kit accordion, first answer open; "compact" a titled accordion, all closed.
 * - ProductInfo: About, HowTo and Faq under the kit Tabs (approved) or stacked; a long description folds.
 * - ProductInfoSummary, GameInfo: key facts about the product or the game.
 */

/* ------------------------------------------------ About ------------------------------------------------ */

export function About({
  text,
  heading = true,
  variant = "plain",
}: {
  text: string;
  heading?: boolean;
  variant?: "plain" | "rich" | "intro";
}) {
  const t = usePdpText();
  if (variant === "intro")
    return (
      <p className="cm-desc" dir="auto">
        {text}
      </p>
    );
  if (variant === "rich") {
    const blocks = text.split(/\n{2,}/);
    return (
      <div className="cm-rich">
        {blocks.map((b, i) => {
          const lines = b.split("\n");
          const bullets = lines.filter((l) => l.trim().startsWith("•"));
          if (bullets.length && bullets.length === lines.length - 1) {
            return (
              <div key={i}>
                <p>{lines[0]}</p>
                <ul>
                  {bullets.map((l) => (
                    <li key={l}>{l.replace(/^\s*•\s*/, "")}</li>
                  ))}
                </ul>
              </div>
            );
          }
          return <p key={i}>{b}</p>;
        })}
      </div>
    );
  }
  return (
    <section className="pdp-about" aria-label={heading ? undefined : t.about}>
      {heading ? <h2 className="pdp-h2">{t.about}</h2> : null}
      <p>{text}</p>
    </section>
  );
}

/* ------------------------------------------------ HowTo ------------------------------------------------ */

export function HowTo({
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
  const t = usePdpText();
  if (variant !== "numbered")
    return (
      <section
        className="cm-steps"
        data-variant={variant === "list" ? "numbered" : "timeline"}
        aria-label={title}
      >
        {title ? <h3 className="cm-steps__title">{title}</h3> : null}
        <ol>
          {steps.map((s, i) => (
            <li key={i}>
              <span className="cm-steps__n" aria-hidden="true">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>
    );
  return (
    <section className="pdp-howto" aria-label={heading ? undefined : t.howTo}>
      {heading ? <h2 className="pdp-h2">{t.howTo}</h2> : null}
      <ol>
        {steps.map((s, i) => (
          <li key={i}>
            <span className="pdp-howto__n" aria-hidden="true">
              {i + 1}
            </span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------ Faq ------------------------------------------------ */

export function Faq({
  faqs,
  heading = true,
  variant = "panel",
  title,
  headingLevel = 3,
}: {
  faqs: { q: string; a: string }[];
  heading?: boolean;
  variant?: "panel" | "compact";
  /** compact: the section title (defaults to "FAQ"). */
  title?: string;
  /** compact: the level of the section title; questions sit one level below. */
  headingLevel?: 2 | 3 | 4;
}) {
  const t = usePdpText();
  const items = faqs.map((f, i) => ({
    id: `q${i}`,
    title: f.q,
    content: <p className="m-0">{f.a}</p>,
  }));
  if (variant === "compact")
    return (
      <section className="cm-faq" aria-label={title ?? t.faq}>
        <h3 className="cm-faq__title">{title ?? t.faq}</h3>
        <Accordion headingLevel={headingLevel === 2 ? 3 : 4} items={items} />
      </section>
    );
  return (
    <section className="pdp-faq" aria-label={heading ? undefined : t.faq}>
      {heading ? <h2 className="pdp-h2">{t.faq}</h2> : null}
      <Accordion headingLevel={3} defaultOpen="q0" items={items} />
    </section>
  );
}

/* ------------------------------------------------ ProductInfo ------------------------------------------------ */

/**
 * The product's information: the approved About, HowTo and Faq parts, under the kit tabs (layout D) or stacked
 * as plain sections. A long description folds behind the kit's Collapsible. Parts with no content are left out.
 */
export function ProductInfo({
  about,
  steps,
  faqs,
  layout = "tabs",
  fold = 320,
}: {
  about?: string;
  steps?: string[];
  faqs?: { q: string; a: string }[];
  layout?: "tabs" | "stacked";
  /** Characters after which the description folds. */
  fold?: number;
}) {
  const x = useStoreText();
  // A long description shows its first paragraph and folds the rest (never cut mid-sentence).
  const cut = about ? about.indexOf("\n\n") : -1;
  const aboutBody =
    about && about.length > fold && cut > 0 ? (
      <Collapsible
        showLabel={x.readMore}
        hideLabel={x.readLess}
        preview={<About text={about.slice(0, cut)} heading={false} />}
      >
        <About text={about.slice(cut + 2)} heading={false} />
      </Collapsible>
    ) : about ? (
      <About text={about} heading={false} />
    ) : null;
  const parts = [
    aboutBody ? { value: "about", label: x.about, content: aboutBody } : null,
    steps?.length
      ? {
          value: "how",
          label: x.howTo,
          content: <HowTo steps={steps} heading={false} />,
        }
      : null,
    faqs?.length
      ? {
          value: "faq",
          label: x.faq,
          content: <Faq faqs={faqs} heading={false} />,
        }
      : null,
  ].filter(Boolean) as { value: string; label: string; content: ReactNode }[];
  if (!parts.length) return null;
  if (layout === "tabs")
    return (
      <div className="sf-info pdp-d__tabs">
        <Tabs
          label={x.info}
          defaultValue={parts[0].value}
          moreLabels={x.infoMore}
          items={parts}
        />
      </div>
    );
  return (
    <div className="sf-info" data-layout="stacked">
      {parts.map((p) => (
        <section
          key={p.value}
          className="sf-info__part"
          aria-labelledby={`sf-info-${p.value}`}
        >
          <h2 className="pdp-h2" id={`sf-info-${p.value}`}>
            {p.label}
          </h2>
          {p.content}
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------ Facts ------------------------------------------------ */

/** Product information summary: category, type, regions, delivery, requirements. */
export function ProductInfoSummary({
  rows,
  title,
}: {
  rows: { key: string; value: ReactNode }[];
  title: string;
}) {
  return (
    <section className="cm-pinfo" aria-label={title}>
      <h3 className="cm-pinfo__title">{title}</h3>
      <KeyValue rows={rows} />
    </section>
  );
}

/** Game information block: artwork thumbnail, publisher-neutral facts, short text. */
export function GameInfo({
  title,
  facts,
  children,
  media,
}: {
  title: string;
  facts: { key: string; value: ReactNode }[];
  children?: ReactNode;
  media?: ReactNode;
}) {
  return (
    <section className="cm-gameinfo" aria-label={title}>
      {media ? <div className="cm-gameinfo__media">{media}</div> : null}
      <div className="cm-gameinfo__body">
        <h3 className="cm-gameinfo__title">{title}</h3>
        <dl className="cm-facts">
          {facts.map((f) => (
            <div key={f.key}>
              <dt>{f.key}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </section>
  );
}
