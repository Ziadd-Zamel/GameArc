"use client";

import { Check, ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { ContextMenu as CtxP, DropdownMenu as MenuP } from "radix-ui";
import { Fragment, useState, type ReactNode } from "react";
import { Button, IconButton } from "./button";
import { DsPortalScope, useDsDir } from "./root";

/* ---------- Breadcrumbs ---------- */

/**
 * Breadcrumbs: links up the hierarchy, the current page last (aria-current). Separators point forward in
 * the reading direction. Under 640px the middle levels collapse into "…", which expands on press.
 */
export function Breadcrumbs({ label, items, moreLabel }: { label: string; items: { label: string; href?: string }[]; moreLabel: string }) {
  const [expanded, setExpanded] = useState(false);
  const collapsible = items.length > 3 && !expanded;
  const Sep = () => <ChevronRight className="ds-crumbs__sep ds-dir" aria-hidden="true" />;
  return (
    <nav aria-label={label} className="ds-crumbs" data-collapsed={collapsible || undefined}>
      <ol>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          const mid = i > 0 && i < items.length - 1;
          return (
            <Fragment key={i}>
              {i === 1 && collapsible ? (
                <li className="ds-crumbs__ellipsis">
                  <button type="button" className="ds-crumbs__more" aria-label={moreLabel} onClick={() => setExpanded(true)}>
                    …
                  </button>
                  <Sep />
                </li>
              ) : null}
              <li className={mid ? "ds-crumbs__mid" : undefined}>
                {last ? (
                  <span aria-current="page">{it.label}</span>
                ) : (
                  <>
                    <a href={it.href ?? "#"} onClick={(e) => e.preventDefault()}>
                      {it.label}
                    </a>
                    <Sep />
                  </>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- Pagination ---------- */

function pageList(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current - 1, current, current + 1]);
  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const p of [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)) {
    if (p - prev > 1) out.push("gap");
    out.push(p);
    prev = p;
  }
  return out;
}

/**
 * Pagination: previous/next plus page numbers on wide screens; previous/next plus "Page 3 of 12" on phones.
 * The current page is a navy circle with aria-current. Arrows point in the reading direction.
 */
export function Pagination({ total, defaultPage = 1, labels }: { total: number; defaultPage?: number; labels: { nav: string; prev: string; next: string; page: (n: number) => string; of: (n: number, t: number) => string } }) {
  const [page, setPage] = useState(defaultPage);
  return (
    <nav aria-label={labels.nav} className="ds-pager">
      <Button variant="outline" icon={<ChevronLeft className="ds-dir" aria-hidden="true" />} disabled={page === 1} onClick={() => setPage(page - 1)} aria-label={labels.prev}>
        {labels.prev}
      </Button>
      <ol>
        {pageList(page, total).map((p, i) =>
          p === "gap" ? (
            <li key={`g${i}`} className="ds-pager__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p}>
              <button type="button" className="ds-pager__page" aria-current={p === page ? "page" : undefined} aria-label={labels.page(p)} onClick={() => setPage(p)}>
                {p}
              </button>
            </li>
          ),
        )}
      </ol>
      <span className="ds-pager__summary" aria-live="polite">
        {labels.of(page, total)}
      </span>
      <Button variant="outline" trailing={<ChevronRight className="ds-dir" aria-hidden="true" />} disabled={page === total} onClick={() => setPage(page + 1)} aria-label={labels.next}>
        {labels.next}
      </Button>
    </nav>
  );
}

/* ---------- Previous / next ---------- */

export function PrevNext({ label, prev, next }: { label: string; prev?: { kicker: string; title: string }; next?: { kicker: string; title: string } }) {
  return (
    <nav aria-label={label} className="ds-prevnext">
      {prev ? (
        <a href="#" data-dir="prev" onClick={(e) => e.preventDefault()}>
          <ChevronLeft className="ds-dir" aria-hidden="true" />
          <span>
            <small>{prev.kicker}</small>
            <strong>{prev.title}</strong>
          </span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a href="#" data-dir="next" onClick={(e) => e.preventDefault()}>
          <span>
            <small>{next.kicker}</small>
            <strong>{next.title}</strong>
          </span>
          <ChevronRight className="ds-dir" aria-hidden="true" />
        </a>
      ) : null}
    </nav>
  );
}

/* ---------- Steps ---------- */

/** Compact step indicator for small spaces: segmented bar plus "Step 2 of 4 · Payment". */
export function StepIndicator({ current, total, title, label }: { current: number; total: number; title: string; label: (c: number, t: number) => string }) {
  return (
    <div className="ds-stepdots">
      <div className="ds-stepdots__label">
        <span>{title}</span>
        <span>{label(current, total)}</span>
      </div>
      <div className="ds-stepdots__bars" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-valuetext={`${label(current, total)}: ${title}`} aria-label={title}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} data-done={i + 1 < current || undefined} data-current={i + 1 === current || undefined} />
        ))}
      </div>
    </div>
  );
}

/** Progress stepper: numbered steps with labels; horizontal on wide screens, vertical under 560px. */
export function Stepper({ label, steps, current, doneLabel }: { label: string; steps: { title: string; hint?: string }[]; current: number; doneLabel: string }) {
  return (
    <ol className="ds-stepper" aria-label={label}>
      {steps.map((s, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li key={i} data-state={state} aria-current={state === "current" ? "step" : undefined}>
            <span className="ds-stepper__mark" aria-hidden="true">
              {state === "done" ? <Check /> : n}
            </span>
            <div>
              <span className="ds-stepper__label">
                {s.title}
                {state === "done" ? <span className="ds-sr"> ({doneLabel})</span> : null}
              </span>
              {s.hint ? <span className="ds-stepper__hint">{s.hint}</span> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Horizontal and vertical navigation ---------- */

export type NavLink = { href: string; label: string; icon?: ReactNode; count?: number; current?: boolean };

export function HorizontalNav({ label, links }: { label: string; links: NavLink[] }) {
  return (
    <nav aria-label={label} className="ds-hnav">
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} aria-current={l.current ? "page" : undefined} onClick={(e) => e.preventDefault()}>
              {l.icon}
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function VerticalNav({ label, groups }: { label: string; groups: { title?: string; links: NavLink[] }[] }) {
  return (
    <nav aria-label={label} className="ds-vnav">
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.title ? <p className="ds-vnav__group">{g.title}</p> : null}
          <ul>
            {g.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} aria-current={l.current ? "page" : undefined} onClick={(e) => e.preventDefault()}>
                  {l.icon}
                  {l.label}
                  {l.count ? <span className="ds-count" data-tone="neutral">{l.count}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------------------------------------ */
/* Menus                                                                                             */
/* ------------------------------------------------------------------------------------------------ */

export type MenuEntry =
  | { type: "item"; label: string; icon?: ReactNode; hint?: string; danger?: boolean; disabled?: boolean; onSelect?: () => void }
  | { type: "check"; label: string; icon?: ReactNode; checked: boolean; onCheckedChange: (v: boolean) => void }
  | { type: "label"; label: string }
  | { type: "sep" };

function DropdownEntries({ entries }: { entries: MenuEntry[] }) {
  return entries.map((e, i) => {
    if (e.type === "sep") return <MenuP.Separator key={i} className="ds-amenu__sep" />;
    if (e.type === "label") return <MenuP.Label key={i} className="ds-amenu__label">{e.label}</MenuP.Label>;
    if (e.type === "check")
      return (
        <MenuP.CheckboxItem key={i} className="ds-amenu__item" checked={e.checked} onCheckedChange={e.onCheckedChange} onSelect={(ev) => ev.preventDefault()}>
          {e.icon}
          {e.label}
          <MenuP.ItemIndicator className="ds-amenu__check">
            <Check aria-hidden="true" />
          </MenuP.ItemIndicator>
        </MenuP.CheckboxItem>
      );
    return (
      <MenuP.Item key={i} className="ds-amenu__item" data-danger={e.danger || undefined} disabled={e.disabled} onSelect={e.onSelect}>
        {e.icon}
        {e.label}
        {e.hint ? <span className="ds-amenu__hint">{e.hint}</span> : null}
      </MenuP.Item>
    );
  });
}

/**
 * Action menu opened from a button. Keyboard: Enter/Space/↓ open, arrows move, typing jumps, Escape
 * closes and returns focus to the trigger. Positioned to stay inside the viewport.
 */
export function DropdownMenu({ trigger, entries, align = "start", label }: { trigger: ReactNode; entries: MenuEntry[]; align?: "start" | "end"; label?: string }) {
  const dir = useDsDir();
  return (
    <MenuP.Root dir={dir} modal={false}>
      <MenuP.Trigger asChild>{trigger}</MenuP.Trigger>
      <MenuP.Portal>
        <DsPortalScope>
          <MenuP.Content className="ds-amenu" align={align} sideOffset={6} collisionPadding={12} aria-label={label}>
            <DropdownEntries entries={entries} />
          </MenuP.Content>
        </DsPortalScope>
      </MenuP.Portal>
    </MenuP.Root>
  );
}

/** Menu button with a chevron (non-directional, never mirrored). */
export function MenuButton({ label, entries, variant = "outline" }: { label: string; entries: MenuEntry[]; variant?: "outline" | "secondary" }) {
  return <DropdownMenu entries={entries} trigger={<Button variant={variant} trailing={<ChevronDown aria-hidden="true" />}>{label}</Button>} />;
}

/** Overflow menu: a circular icon button with "more" (horizontal dots, never mirrored). */
export function OverflowMenu({ label, entries }: { label: string; entries: MenuEntry[] }) {
  return (
    <DropdownMenu
      align="end"
      label={label}
      entries={entries}
      trigger={
        <IconButton label={label} variant="ghost">
          <MoreHorizontal aria-hidden="true" />
        </IconButton>
      }
    />
  );
}

/** Static rendering of a menu panel (same classes), for the review page. */
export function MenuPreview({ entries, label }: { entries: MenuEntry[]; label: string }) {
  return (
    <div className="ds-amenu" data-static="" role="presentation" aria-label={label}>
      {entries.map((e, i) => {
        if (e.type === "sep") return <div key={i} className="ds-amenu__sep" />;
        if (e.type === "label")
          return (
            <div key={i} className="ds-amenu__label">
              {e.label}
            </div>
          );
        return (
          <div key={i} className="ds-amenu__item" data-danger={e.type === "item" && e.danger ? "" : undefined} data-disabled={e.type === "item" && e.disabled ? "" : undefined} data-force={i === 1 ? "active" : undefined}>
            {e.icon}
            {e.label}
            {e.type === "item" && e.hint ? <span className="ds-amenu__hint">{e.hint}</span> : null}
            {e.type === "check" && e.checked ? <Check className="ds-amenu__check" aria-hidden="true" /> : null}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Context menu on right-click (desktop) or long-press (touch). Every action in it must also be reachable
 * another way (an overflow menu), since context menus are hard to discover.
 */
export function ContextMenu({ area, entries }: { area: ReactNode; entries: { label: string; icon?: ReactNode; danger?: boolean; disabled?: boolean }[] }) {
  const dir = useDsDir();
  return (
    <CtxP.Root dir={dir} modal={false}>
      <CtxP.Trigger asChild>{area}</CtxP.Trigger>
      <CtxP.Portal>
        <DsPortalScope>
          <CtxP.Content className="ds-amenu" collisionPadding={12}>
            {entries.map((e, i) => (
              <CtxP.Item key={i} className="ds-amenu__item" data-danger={e.danger || undefined} disabled={e.disabled}>
                {e.icon}
                {e.label}
              </CtxP.Item>
            ))}
          </CtxP.Content>
        </DsPortalScope>
      </CtxP.Portal>
    </CtxP.Root>
  );
}
