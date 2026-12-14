"use client";

import { Check, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Look = { elevated?: boolean; compact?: boolean; tone?: "info"; className?: string };

const look = ({ elevated, compact, tone }: Look) => ({ "data-elevated": elevated || undefined, "data-compact": compact || undefined, "data-tone": tone });

/**
 * Card header: optional icon container, title, subtitle, and an optional aside (a badge or an overflow
 * menu) at the end. The title level is set by the page.
 */
export function CardHeader({ icon, title, subtitle, aside, as: H = "h3" }: { icon?: ReactNode; title: ReactNode; subtitle?: ReactNode; aside?: ReactNode; as?: "h2" | "h3" | "h4" | "span" }) {
  // Inside a button (selectable card) everything must be phrasing content, so "span" switches to spans.
  const Box = H === "span" ? "span" : "div";
  const Sub = H === "span" ? "span" : "p";
  return (
    <Box className="ds-card__head">
      {icon}
      <Box className="ds-card__head-text">
        <H className="ds-card__title">{title}</H>
        {subtitle ? <Sub className="ds-card__subtitle">{subtitle}</Sub> : null}
      </Box>
      {aside ? <Box className="ds-card__aside">{aside}</Box> : null}
    </Box>
  );
}

export function CardBody({ children, inline }: { children: ReactNode; inline?: boolean }) {
  const P = inline ? "span" : "p";
  return <P className="ds-card__body">{children}</P>;
}

/** Card footer. `split` puts a divider above and spreads its content to both ends. */
export function CardFooter({ children, split }: { children: ReactNode; split?: boolean }) {
  return (
    <div className="ds-card__foot" data-split={split || undefined}>
      {children}
    </div>
  );
}

export function CardMedia({ children }: { children: ReactNode }) {
  return <div className="ds-card__media">{children}</div>;
}

/** Static card: content only, no hover. */
export function Card({ children, ...rest }: Look & { children: ReactNode }) {
  return (
    <article className={cn("ds-card", rest.className)} {...look(rest)}>
      {children}
    </article>
  );
}

/**
 * Interactive card: the whole card is one link (so there is one target and one name). Lifts slightly on
 * hover; shows the royal focus ring from the keyboard. Put no other buttons inside.
 */
export function LinkCard({ href, children, force, ...rest }: Look & { href: string; children: ReactNode; force?: "hover" | "focus" }) {
  return (
    <a href={href} className={cn("ds-card", rest.className)} data-interactive="" data-force={force} onClick={(e) => e.preventDefault()} {...look(rest)}>
      {children}
    </a>
  );
}

/** Chevron for the end of an interactive card; points forward in either direction. */
export function CardGo() {
  return <ChevronRight className="ds-card__go ds-dir" aria-hidden="true" />;
}

/**
 * Selectable card: a checkbox in card form (role="checkbox"), for picking one or more rich options
 * (e.g. add-ons). The corner box mirrors the checkbox look so the state never depends on colour alone.
 */
export function SelectableCard({ checked, onCheckedChange, children, ...rest }: Look & { checked: boolean; onCheckedChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} className={cn("ds-card", rest.className)} data-selectable="" onClick={() => onCheckedChange(!checked)} {...look(rest)}>
      <span className="ds-card__check" aria-hidden="true">
        {checked ? <Check /> : null}
      </span>
      {children}
    </button>
  );
}

/** Unavailable card: still readable, clearly not actionable, with the reason in words. */
export function UnavailableCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <article className={cn("ds-card", className)} data-unavailable="">
      {children}
    </article>
  );
}
