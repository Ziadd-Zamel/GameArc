"use client";

import { Check, Clock, Copy, User } from "lucide-react";
import { Avatar as AvatarP, Slider as SliderP } from "radix-ui";
import { useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { IconButton } from "./button";
import { useDsDir } from "./root";

/* ---------- Icon container ---------- */

export type IconTone = "royal" | "lime" | "teal" | "neutral" | "warning" | "error" | "navy";

/** Rounded-square (or round) container for one icon. Decorative unless given a label. */
export function IconBox({ tone = "royal", size = "md", round, label, children, className }: { tone?: IconTone; size?: "sm" | "md" | "lg" | "xl"; round?: boolean; label?: string; children: ReactNode; className?: string }) {
  return (
    <span className={cn("ds-iconbox", className)} data-tone={tone === "royal" ? undefined : tone} data-size={size === "md" ? undefined : size} data-round={round || undefined} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {children}
    </span>
  );
}

/* ---------- Avatar ---------- */

export type Presence = "online" | "away" | "offline";

/**
 * Avatar: image when it loads, initials otherwise, a person icon when there are no initials either.
 * The status dot is announced through the accessible name.
 */
export function Avatar({ name, src, initials, size = "md", tone, status, statusLabel }: { name: string; src?: string; initials?: string; size?: "xs" | "sm" | "md" | "lg" | "xl"; tone?: "lime" | "teal"; status?: Presence; statusLabel?: string }) {
  const sep = useDsDir() === "rtl" ? "، " : ", ";
  return (
    <AvatarP.Root className="ds-avatar" data-size={size === "md" ? undefined : size} data-tone={tone} role="img" aria-label={statusLabel ? `${name}${sep}${statusLabel}` : name}>
      {src ? <AvatarP.Image className="ds-avatar__img" src={src} alt="" /> : null}
      <AvatarP.Fallback className="ds-avatar__fallback" delayMs={src ? 400 : 0}>
        {initials ? <span aria-hidden="true">{initials}</span> : <User aria-hidden="true" />}
      </AvatarP.Fallback>
      {status ? <span className="ds-avatar__status" data-status={status} aria-hidden="true" /> : null}
    </AvatarP.Root>
  );
}

export function AvatarGroup({ people, max = 3, size = "md", moreLabel }: { people: { name: string; initials?: string; src?: string; tone?: "lime" | "teal" }[]; max?: number; size?: "sm" | "md" | "lg"; moreLabel: (n: number) => string }) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  const sep = useDsDir() === "rtl" ? "، " : ", ";
  return (
    <span className="ds-avatars" role="group" aria-label={people.map((p) => p.name).join(sep)}>
      {shown.map((p) => (
        <Avatar key={p.name} {...p} size={size} />
      ))}
      {rest > 0 ? (
        <span className="ds-avatar ds-avatars__more" data-size={size === "md" ? undefined : size} role="img" aria-label={moreLabel(rest)}>
          <span aria-hidden="true">+{rest}</span>
        </span>
      ) : null}
    </span>
  );
}

/** Presence with words, for places where a dot alone would be too little. */
export function PresenceLabel({ status, children }: { status: Presence; children: ReactNode }) {
  return (
    <span className="ds-presence" data-status={status}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

/* ---------- Divider and section heading ---------- */

export function Divider({ label, vertical }: { label?: ReactNode; vertical?: boolean }) {
  if (label) {
    return (
      <div className="ds-divider-label" role="separator">
        {label}
      </div>
    );
  }
  return <hr className="ds-divider" data-vertical={vertical || undefined} aria-orientation={vertical ? "vertical" : undefined} />;
}

export function SectionHeading({ kicker, title, subtitle, action, level = 2 }: { kicker?: ReactNode; title: ReactNode; subtitle?: ReactNode; action?: ReactNode; level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="ds-sechead">
      <div className="min-w-0">
        {kicker ? <span className="ds-sechead__kicker">{kicker}</span> : null}
        <H className="ds-sechead__title">{title}</H>
        {subtitle ? <p className="ds-sechead__sub">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

/* ---------- List and key-value rows ---------- */

export type ListItem = { id: string; title: ReactNode; description?: ReactNode; leading?: ReactNode; trailing?: ReactNode; href?: string };

export function List({ items, label }: { items: ListItem[]; label?: string }) {
  return (
    <ul className="ds-list" aria-label={label}>
      {items.map((it) => {
        const inner = (
          <>
            {it.leading}
            <span className="ds-list__text">
              <span className="ds-list__title">{it.title}</span>
              {it.description ? <span className="ds-list__desc">{it.description}</span> : null}
            </span>
            {it.trailing ? <span className="ds-list__trail">{it.trailing}</span> : null}
          </>
        );
        return (
          <li key={it.id}>
            {it.href ? (
              <a className="ds-list__row" href={it.href} onClick={(e) => e.preventDefault()}>
                {inner}
              </a>
            ) : (
              <div className="ds-list__row">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function KeyValue({ rows }: { rows: { key: ReactNode; value: ReactNode; total?: boolean }[] }) {
  return (
    <dl className="ds-kv">
      {rows.map((r, i) => (
        <div key={i} data-total={r.total || undefined}>
          <dt>{r.key}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Table ---------- */

export type Column<T> = { key: string; header: ReactNode; cell: (row: T) => ReactNode; numeric?: boolean };

/**
 * Data table. Wide screens get a real table that scrolls sideways if it must; with `stack`, screens under
 * 640px get one card per row instead (same data, label beside each value).
 */
export function Table<T>({ caption, columns, rows, rowKey, stack, cardTitle }: { caption: string; columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; stack?: boolean; cardTitle?: (row: T) => ReactNode }) {
  return (
    <div data-stack={stack || undefined}>
      <div className="ds-table-wrap" tabIndex={0} role="region" aria-label={caption}>
        <table className="ds-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" data-num={c.numeric || undefined}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={rowKey(r)}>
                {columns.map((c) => (
                  <td key={c.key} data-num={c.numeric || undefined}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {stack ? (
        <ul className="ds-table-cards" aria-label={caption}>
          {rows.map((r) => (
            <li key={rowKey(r)} className="ds-card" data-compact="" style={{ flexDirection: "column", alignItems: "stretch", gap: 4 }}>
              {cardTitle ? <strong className="ds-card__title">{cardTitle(r)}</strong> : null}
              <KeyValue rows={columns.map((c) => ({ key: c.header, value: c.cell(r) }))} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ---------- Copy value ---------- */

/** A value to copy (gift card code, order number). The confirmation is announced politely. */
export function CopyValue({ value, copyLabel, copiedLabel, failedLabel }: { value: string; copyLabel: string; copiedLabel: string; failedLabel: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const text = useRef<HTMLElement>(null);
  const copy = useCallback(async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      ok = false;
    }
    if (!ok && text.current) {
      // Clipboard blocked: select the value so the user can copy it themselves, and say so.
      const range = document.createRange();
      range.selectNodeContents(text.current);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    setState(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), ok ? 2400 : 6000);
  }, [value]);
  return (
    <span className="inline-flex flex-col items-start gap-1.5" style={{ maxWidth: "100%" }}>
      <span className="ds-copyval">
        <bdi ref={text} dir="ltr">
          {value}
        </bdi>
        <IconButton label={copyLabel} size="sm" variant="ghost" onClick={copy}>
          {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </IconButton>
      </span>
      <span className="ds-copied" role="status" data-failed={state === "failed" || undefined}>
        {state === "copied" ? (
          <>
            <Check aria-hidden="true" />
            {copiedLabel}
          </>
        ) : state === "failed" ? (
          failedLabel
        ) : null}
      </span>
    </span>
  );
}

/* ---------- Price ---------- */

const formatMoney = (locale: string, n: number) => new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG", { style: "currency", currency: "EGP", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

/**
 * Price in EGP with Latin digits (as on receipts and cards in Egypt). A previous price is struck through
 * and named for screen readers; the discount badge is optional.
 */
export function Price({ locale, amount, was, size = "md", wasLabel, nowLabel, free, badge }: { locale: string; amount: number; was?: number; size?: "sm" | "md" | "lg"; wasLabel: string; nowLabel: string; free?: string; badge?: ReactNode }) {
  return (
    <span className="ds-price" data-size={size === "md" ? undefined : size}>
      {free && amount === 0 ? (
        <span className="ds-price__free">{free}</span>
      ) : (
        <span className="ds-price__now">
          {was ? <span className="ds-sr">{nowLabel} </span> : null}
          <bdi>{formatMoney(locale, amount)}</bdi>
        </span>
      )}
      {was ? (
        <s className="ds-price__was">
          <span className="ds-sr">{wasLabel} </span>
          <bdi>{formatMoney(locale, was)}</bdi>
        </s>
      ) : null}
      {badge}
    </span>
  );
}

/* ---------- Countdown ---------- */

const subscribeSecond = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const nowSecond = () => Math.floor(Date.now() / 1000);
const serverSecond = () => null;

/**
 * Countdown to a time (`endsAt` in milliseconds since epoch, as Date.now() gives). Renders "--" on the server and fills in on the client, so
 * there is no hydration mismatch. It is a timer, not a live region: it never announces every second.
 */
export function Countdown({ endsAt, label, units, compact, endedLabel }: { endsAt: number; label: string; units: { h: string; m: string; s: string }; compact?: boolean; endedLabel: string }) {
  const now = useSyncExternalStore(subscribeSecond, nowSecond, serverSecond);
  const left = now === null ? null : Math.max(0, Math.floor(endsAt / 1000) - now);
  const parts = left === null ? ["--", "--", "--"] : [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) => String(n).padStart(2, "0"));
  const spoken = left === null ? label : left === 0 ? endedLabel : `${label} ${parts[0]} ${units.h} ${parts[1]} ${units.m}`;
  if (compact) {
    return (
      <span className="ds-countdown" data-compact="" role="timer" aria-label={spoken}>
        <span className="ds-countdown__time" aria-hidden="true">
          <Clock />
          <bdi dir="ltr">{parts.join(":")}</bdi>
        </span>
      </span>
    );
  }
  return (
    <div className="ds-countdown" role="timer" aria-label={spoken}>
      <span className="ds-countdown__label" aria-hidden="true">
        {label}
      </span>
      <span className="ds-countdown__cells" dir="ltr" aria-hidden="true">
        {parts.map((p, i) => (
          <span key={i} className="contents">
            {i ? <span className="ds-countdown__colon">:</span> : null}
            <span className="ds-countdown__cell">
              <span className="ds-countdown__num">{p}</span>
              <span className="ds-countdown__unit">{[units.h, units.m, units.s][i]}</span>
            </span>
          </span>
        ))}
      </span>
    </div>
  );
}

/* ---------- Counter and notification indicator ---------- */

export function Count({ value, max = 99, tone = "navy", label }: { value: number; max?: number; tone?: "navy" | "lime" | "error" | "royal" | "neutral"; label?: string }) {
  return (
    <span className="ds-count" data-tone={tone === "navy" ? undefined : tone} aria-label={label} role={label ? "img" : undefined}>
      <span dir="ltr" aria-hidden={label ? true : undefined}>{value > max ? `${max}+` : value}</span>
    </span>
  );
}

/**
 * Icon button with an unread indicator. The count goes into the button's name ("Notifications, 3 unread"),
 * so the visual badge itself is hidden from screen readers.
 */
export function NotifyButton({ label, count, dot, icon, unreadLabel, newLabel }: { label: string; count?: number; dot?: boolean; icon: ReactNode; unreadLabel: (n: number) => string; newLabel?: string }) {
  const sep = useDsDir() === "rtl" ? "، " : ", ";
  const name = count ? `${label}${sep}${unreadLabel(count)}` : dot && newLabel ? `${label}${sep}${newLabel}` : label;
  return (
    <span className="ds-notify">
      <IconButton label={name} variant="ghost">
        {icon}
      </IconButton>
      {count ? (
        <span className="ds-count" data-tone="error" aria-hidden="true">
          <span dir="ltr">{count > 99 ? "99+" : count}</span>
        </span>
      ) : dot ? (
        <span className="ds-count-dot" aria-hidden="true" />
      ) : null}
    </span>
  );
}

/* ---------- Slider ---------- */

/** Range slider (e.g. a price filter). Keyboard: arrows, Page Up/Down, Home/End; direction aware. */
export function RangeSlider({ label, min, max, step, defaultValue, format, thumbLabels, disabled }: { label: string; min: number; max: number; step: number; defaultValue: [number, number]; format: (n: number) => string; thumbLabels: [string, string]; disabled?: boolean }) {
  const dir = useDsDir();
  const [value, setValue] = useState(defaultValue);
  return (
    <div>
      <span className="ds-label" id={`slider-${label}`}>
        {label}
      </span>
      <SliderP.Root className="ds-slider mt-2" min={min} max={max} step={step} value={value} onValueChange={(v) => setValue([v[0], v[1]])} dir={dir} disabled={disabled} minStepsBetweenThumbs={1} aria-labelledby={`slider-${label}`}>
        <SliderP.Track className="ds-slider__track">
          <SliderP.Range className="ds-slider__range" />
        </SliderP.Track>
        <SliderP.Thumb className="ds-slider__thumb" aria-label={thumbLabels[0]} aria-valuetext={format(value[0])} />
        <SliderP.Thumb className="ds-slider__thumb" aria-label={thumbLabels[1]} aria-valuetext={format(value[1])} />
      </SliderP.Root>
      <div className="ds-slider__values" aria-hidden="true">
        <bdi>{format(value[0])}</bdi>
        <bdi>{format(value[1])}</bdi>
      </div>
    </div>
  );
}

/* ---------- Timeline ---------- */

export function Timeline({ items, label }: { items: { title: ReactNode; time?: ReactNode; state: "done" | "current" | "todo" }[]; label: string }) {
  return (
    <ol className="ds-timeline" aria-label={label}>
      {items.map((it, i) => (
        <li key={i} data-state={it.state} aria-current={it.state === "current" ? "step" : undefined}>
          <span className="ds-timeline__mark" aria-hidden="true">
            {it.state === "done" ? <Check /> : null}
          </span>
          <span>
            <span className="ds-timeline__title">{it.title}</span>
            {it.time ? <span className="ds-timeline__time">{it.time}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
