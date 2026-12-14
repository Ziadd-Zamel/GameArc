"use client";

import type { ReactNode } from "react";
import { Illustration, type IllustrationName, type IllustrationTone } from "./illustrations";

/** Circular spinner. Give it a label when it stands alone; inside a labelled control it is decorative. */
export function Spinner({ size = "md", label, tone }: { size?: "sm" | "md" | "lg" | "xl"; label?: string; tone?: "royal" }) {
  return (
    <span className="ds-spinner" data-size={size} data-tone={tone} role={label ? "status" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: "inline-block" }} />
  );
}

/** Spinner plus a short message, announced politely. */
export function InlineLoading({ children }: { children: ReactNode }) {
  return (
    <span className="ds-inline-loading" role="status">
      <span className="ds-spinner" data-size="sm" aria-hidden="true" />
      {children}
    </span>
  );
}

/**
 * Progress bar. With a value it is determinate (aria-valuenow); without one it is indeterminate (a
 * sliding segment, or a calm static bar with reduced motion). The track keeps its height either way.
 */
export function ProgressBar({ label, value, valueText, tone }: { label: string; value?: number; valueText?: string; tone?: "lime" }) {
  const indeterminate = value === undefined;
  return (
    <div className="ds-progress" data-indeterminate={indeterminate || undefined} data-tone={tone}>
      <div className="ds-progress__label">
        <span>{label}</span>
        {valueText ? <span>{valueText}</span> : null}
      </div>
      <div
        className="ds-progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={indeterminate ? undefined : 0}
        aria-valuemax={indeterminate ? undefined : 100}
        aria-valuenow={indeterminate ? undefined : value}
        aria-valuetext={valueText}
        aria-busy={indeterminate || undefined}
      >
        <span className="ds-progress__bar" style={indeterminate ? undefined : { width: `${value}%` }} />
      </div>
    </div>
  );
}

/* ---------- Skeletons: same size as the content they stand in for ---------- */

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="ds-skel-text" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="ds-skel" />
      ))}
    </div>
  );
}

export function SkeletonImage() {
  return <span className="ds-skel ds-skel--img" aria-hidden="true" />;
}

/** Wrapper announcing that a region is loading; the shapes inside are hidden from screen readers. */
export function Loading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span className="ds-sr">{label}</span>
      {children}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="ds-card" aria-hidden="true">
      <SkeletonImage />
      <span className="ds-skel" style={{ height: 16, width: "70%" }} />
      <SkeletonText lines={2} />
      <span className="ds-skel" style={{ height: 40, width: 120, borderRadius: 9999 }} />
    </div>
  );
}

export function SkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <ul className="ds-list" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i}>
          <div className="ds-list__row">
            <span className="ds-skel ds-skel--circle" style={{ width: 40, height: 40, flex: "none" }} />
            <span className="ds-list__text" style={{ gap: 8 }}>
              <span className="ds-skel" style={{ height: 12, width: "55%" }} />
              <span className="ds-skel" style={{ height: 10, width: "35%" }} />
            </span>
            <span className="ds-skel" style={{ height: 12, width: 56 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Empty states and problem states ---------- */

export type EmptySize = "compact" | "standard" | "page";

/**
 * One family for "nothing here yet" and "something is in the way", in three sizes:
 *  - compact: inline, beside its action, inside a list or a panel;
 *  - standard: a section that has no content (illustration, heading, one sentence, actions);
 *  - page: a whole page or screen (larger illustration and heading).
 * An empty state is not an error: use kind="problem" (connection, failure, maintenance, restricted) for
 * those. Problems that appear after an action are announced (role="alert"); empty states are not.
 * Actions are optional; give at most one primary and one secondary.
 */
export function EmptyState({
  size = "standard",
  illustration,
  tone = "brand",
  icon,
  title,
  children,
  action,
  secondaryAction,
  kind = "empty",
  announce,
  headingLevel = 3,
}: {
  size?: EmptySize;
  illustration?: IllustrationName;
  tone?: IllustrationTone;
  /** For compact states without an illustration. */
  icon?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  kind?: "empty" | "problem";
  /** Announce it when it replaces content after an action (retry failed, went offline). */
  announce?: boolean;
  headingLevel?: 2 | 3 | 4;
}) {
  const H = (size === "compact" ? "p" : (`h${headingLevel}` as const)) as "p" | "h2" | "h3" | "h4";
  return (
    <div className="ds-empty" data-size={size} data-kind={kind} data-tone={tone === "brand" ? undefined : tone} role={announce ? "alert" : undefined}>
      {illustration ? (
        <Illustration name={illustration} tone={tone} className="ds-empty__art" />
      ) : icon ? (
        <span className="ds-empty__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div className="ds-empty__text">
        <H className="ds-empty__title">{title}</H>
        {children ? <p className="ds-empty__body">{children}</p> : null}
      </div>
      {action || secondaryAction ? (
        <div className="ds-empty__actions">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
