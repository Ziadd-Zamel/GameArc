"use client";

import { Accordion as AccP } from "radix-ui";
import type { ReactNode } from "react";

/*
 * GameArc accordion: the signature disclosure.
 *
 * Every item is a rounded tile. Collapsed, it is a soft fill with a white circular indicator holding a navy
 * plus. On hover the fill deepens; when it opens, the tile lifts to white with a hairline and a soft shadow,
 * and the indicator becomes a lime disc whose plus folds into a minus. The content lines up with the title
 * column, not the tile edge, so the open item reads as one block.
 *
 * Variants:
 *  - signature: separate tiles, for FAQ and help.
 *  - compact: flat rows with dividers and a small indicator, for filters and settings.
 *  - grouped: one rounded container with separators, for related details (product info).
 *  - rich: signature tiles whose content is styled for lists, steps, images, links and actions.
 *  - summary: tiles whose header carries a trailing value (a total, a status), for order summaries.
 *
 * Built on Radix: each header is a heading containing a button with aria-expanded and aria-controls; the
 * panel is a labelled region. Arrow keys, Home and End move between headers. Height animates with the
 * measured content height; under reduced motion it snaps open.
 */

export type AccordionVariant = "signature" | "compact" | "grouped" | "rich" | "summary";

export type AccordionItemData = {
  id: string;
  title: ReactNode;
  /** A second line under the title (a short summary of what's inside). */
  subtitle?: ReactNode;
  /** A small leading icon, in a tinted tile. */
  icon?: ReactNode;
  /** A count shown after the title (e.g. selected filters). */
  count?: number;
  /** A status badge after the title. Pass an approved <Badge>. */
  status?: ReactNode;
  /** A value at the end of the header, before the indicator (a total, a date). */
  trailing?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
  /** Review-only: show a state without interacting. */
  force?: "hover" | "pressed" | "focus";
};

type CommonProps = {
  items: AccordionItemData[];
  variant?: AccordionVariant;
  /** Heading level of each item header, to fit the page outline. */
  headingLevel?: 2 | 3 | 4;
  /** Accessible label for counts, e.g. (n) => `${n} selected`. */
  countLabel?: (n: number) => string;
  className?: string;
};

type SingleProps = CommonProps & { multiple?: false; defaultOpen?: string; value?: string; onValueChange?: (v: string) => void };
type MultipleProps = CommonProps & { multiple: true; defaultOpen?: string[]; value?: string[]; onValueChange?: (v: string[]) => void };

function Indicator() {
  return (
    <span className="ds-acc__ind" aria-hidden="true">
      <svg viewBox="0 0 16 16">
        <path className="ds-acc__ind-h" d="M3.5 8 H12.5" />
        <path className="ds-acc__ind-v" d="M8 3.5 V12.5" />
      </svg>
    </span>
  );
}

function Item({ item, headingLevel, countLabel }: { item: AccordionItemData; headingLevel: 2 | 3 | 4; countLabel?: (n: number) => string }) {
  return (
    <AccP.Item value={item.id} disabled={item.disabled} className="ds-acc__item" data-force={item.force}>
      <AccP.Header asChild>
        {(() => {
          const H = `h${headingLevel}` as "h2" | "h3" | "h4";
          return (
            <H className="ds-acc__header">
              <AccP.Trigger className="ds-acc__trigger" data-force={item.force}>
                {item.icon ? (
                  <span className="ds-acc__icon" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className="ds-acc__label">
                  <span className="ds-acc__title-row">
                    <span className="ds-acc__title" dir="auto">
                      {item.title}
                    </span>
                    {item.count !== undefined ? (
                      <span className="ds-acc__count">
                        <span aria-hidden="true">{item.count}</span>
                        <span className="ds-sr">{countLabel ? countLabel(item.count) : String(item.count)}</span>
                      </span>
                    ) : null}
                    {item.status ? <span className="ds-acc__status">{item.status}</span> : null}
                  </span>
                  {item.subtitle ? <span className="ds-acc__subtitle">{item.subtitle}</span> : null}
                </span>
                {item.trailing ? <span className="ds-acc__trailing">{item.trailing}</span> : null}
                <Indicator />
              </AccP.Trigger>
            </H>
          );
        })()}
      </AccP.Header>
      <AccP.Content className="ds-acc__content">
        <div className="ds-acc__inner">{item.content}</div>
      </AccP.Content>
    </AccP.Item>
  );
}

export function Accordion(props: SingleProps | MultipleProps) {
  const { items, variant = "signature", headingLevel = 3, countLabel, className } = props;
  const list = items.map((it) => <Item key={it.id} item={it} headingLevel={headingLevel} countLabel={countLabel} />);
  const cls = className ? `ds-acc ${className}` : "ds-acc";
  if (props.multiple) {
    return (
      <AccP.Root type="multiple" className={cls} data-variant={variant} defaultValue={props.defaultOpen} value={props.value} onValueChange={props.onValueChange}>
        {list}
      </AccP.Root>
    );
  }
  return (
    <AccP.Root type="single" collapsible className={cls} data-variant={variant} defaultValue={props.defaultOpen} value={props.value} onValueChange={props.onValueChange}>
      {list}
    </AccP.Root>
  );
}
