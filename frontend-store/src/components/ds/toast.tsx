"use client";

import {
  AlertCircle,
  AlertTriangle,
  Bell,
  Check,
  Info,
  RotateCcw,
  X,
} from "lucide-react";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button, IconButton } from "./button";

/*
 * GameArc toasts: a compact white surface with a tinted icon tile, one clear title, an optional short
 * description, one action at the end and a small dismiss control. Timed toasts show how long they have
 * left as a hairline at the bottom; it pauses while the pointer or keyboard focus is on the toast.
 *
 * Placement: bottom corner at the end of the reading direction on desktop (newest nearest the edge, the
 * stack grows upward); top of the screen on phones (newest on top, the stack grows downward), clear of
 * bottom navigation and checkout buttons.
 *
 * Toasts are for passing confirmations. Errors, loading and progress stay until they are resolved or
 * dismissed, and anything the customer must act on also belongs on the page (an inline alert): a toast is
 * never the only place an important error is shown.
 */

export type ToastTone =
  "success" | "error" | "warning" | "info" | "neutral" | "loading";
export type ToastAction = {
  label: string;
  onClick: () => void;
  undo?: boolean;
};
export type ToastInput = {
  tone?: ToastTone;
  title: string;
  description?: string;
  action?: ToastAction;
  /** 0–100: shows a determinate bar (uploads, top-up progress). Implies persistent. */
  progress?: number;
  /** Stays until dismissed. Errors, loading and progress toasts are always persistent. */
  persistent?: boolean;
  /** Single line, smaller tile; for short confirmations. */
  compact?: boolean;
  /** Milliseconds; defaults depend on content (see durationFor). */
  duration?: number;
};
type ToastItem = ToastInput & { id: number; leaving?: boolean };

type ToastApi = {
  show: (t: ToastInput) => number;
  update: (id: number, t: Partial<ToastInput>) => void;
  dismiss: (id: number) => void;
  clear: () => void;
};
const ToastContext = createContext<ToastApi | null>(null);

export function useToast() {
  const ctx = use(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <Toaster>");
  return ctx;
}

const TILE_ICONS = {
  success: Check,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  neutral: Bell,
} as const;

/** Time on screen: longer for longer text and for toasts with an action; never for persistent ones. */
export function durationFor(t: ToastInput): number {
  const tone = t.tone ?? "info";
  if (
    t.persistent ||
    tone === "error" ||
    tone === "loading" ||
    t.progress !== undefined
  )
    return 0;
  if (t.duration) return t.duration;
  if (t.action) return 8000;
  return t.description ? 6000 : 4500;
}

/** One toast. Also rendered statically on the review page (same markup, nothing focusable). */
export function ToastView({
  toast,
  closeLabel,
  onClose,
  staticPreview,
  timer,
}: {
  toast: ToastInput;
  closeLabel: string;
  onClose?: () => void;
  staticPreview?: boolean;
  timer?: { ms: number; paused: boolean };
}) {
  const tone = toast.tone ?? "info";
  const Icon = tone === "loading" ? null : TILE_ICONS[tone];
  const dismissible = tone !== "loading" && toast.progress === undefined;
  const tab = staticPreview ? -1 : undefined;
  return (
    // The wrapper is a size container: on narrow toasts the action moves under the text.
    <div className="ds-toast-cq">
      <div
        className="ds-toast"
        data-tone={tone}
        data-compact={toast.compact || undefined}
        data-static={staticPreview || undefined}
        data-desc={toast.description ? "" : undefined}
      >
        <span className="ds-toast__tile" aria-hidden="true">
          {Icon ? <Icon /> : <span className="ds-spinner" />}
        </span>
        <div className="ds-toast__main">
          <p className="ds-toast__title">{toast.title}</p>
          {toast.description ? (
            <p className="ds-toast__desc">{toast.description}</p>
          ) : null}
          {toast.progress !== undefined ? (
            <span
              className="ds-toast__progress"
              role="progressbar"
              aria-label={toast.title}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(toast.progress)}
            >
              <span
                style={{
                  width: `${Math.max(0, Math.min(100, toast.progress))}%`,
                }}
              />
            </span>
          ) : null}
        </div>
        {toast.action ? (
          <Button
            variant="secondary"
            size="sm"
            className="ds-toast__action"
            icon={
              toast.action.undo ? <RotateCcw aria-hidden="true" /> : undefined
            }
            onClick={() => {
              toast.action?.onClick();
              onClose?.();
            }}
            tabIndex={tab}
          >
            {toast.action.label}
          </Button>
        ) : null}
        {dismissible ? (
          <IconButton
            label={closeLabel}
            size="sm"
            className="ds-toast__close"
            onClick={onClose}
            tabIndex={tab}
          >
            <X aria-hidden="true" />
          </IconButton>
        ) : null}
        {timer && timer.ms > 0 ? (
          <span
            className="ds-toast__timer"
            aria-hidden="true"
            style={{
              animationDuration: `${timer.ms}ms`,
              animationPlayState: timer.paused ? "paused" : "running",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function LiveToast({
  item,
  closeLabel,
  onDismiss,
}: {
  item: ToastItem;
  closeLabel: string;
  onDismiss: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const total = durationFor(item);
  // Remaining time survives pauses: hovering or focusing the toast stops the clock, leaving restarts it.
  const remaining = useRef(total);
  const startedAt = useRef(0);
  useEffect(() => {
    remaining.current = total;
  }, [total, item.title]);
  useEffect(() => {
    if (!total || paused || item.leaving) return;
    startedAt.current = Date.now();
    const t = setTimeout(() => onDismiss(item.id), remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [total, paused, item.leaving, item.id, onDismiss]);
  const tone = item.tone ?? "info";
  return (
    <li
      className="ds-toaster__item"
      data-leaving={item.leaving || undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setPaused(false);
      }}
      onKeyDown={(e) => {
        if (
          e.key === "Escape" &&
          tone !== "loading" &&
          item.progress === undefined
        )
          onDismiss(item.id);
      }}
    >
      <ToastView
        toast={item}
        closeLabel={closeLabel}
        onClose={() => onDismiss(item.id)}
        timer={total ? { ms: total, paused } : undefined}
      />
    </li>
  );
}

const MAX = 3;
const EXIT_MS = 200;

/**
 * Toast region and API. At most three toasts: when a fourth arrives, the oldest timed toast leaves first;
 * persistent ones (errors, loading, progress) are kept. Two always-present live regions announce the newest
 * toast: polite for most, assertive for errors. Progress percentages are not announced every tick.
 */
export function Toaster({
  label,
  closeLabel,
  children,
}: {
  label: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);
  const remove = useCallback(
    (id: number) => setItems((cur) => cur.filter((t) => t.id !== id)),
    [],
  );
  const dismiss = useCallback(
    (id: number) => {
      setItems((cur) =>
        cur.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
      );
      setTimeout(() => remove(id), EXIT_MS);
    },
    [remove],
  );
  const show = useCallback((t: ToastInput) => {
    const id = next.current++;
    setItems((cur) => {
      let list = [{ ...t, id }, ...cur.filter((x) => !x.leaving)];
      while (list.length > MAX) {
        const drop =
          [...list].reverse().find((x) => durationFor(x) > 0) ??
          list[list.length - 1];
        list = list.filter((x) => x !== drop);
      }
      return list;
    });
    return id;
  }, []);
  const update = useCallback(
    (id: number, t: Partial<ToastInput>) =>
      setItems((cur) => cur.map((x) => (x.id === id ? { ...x, ...t } : x))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);
  const api = useMemo(
    () => ({ show, update, dismiss, clear }),
    [show, update, dismiss, clear],
  );
  const latest = items.find((t) => !t.leaving);
  const say = latest
    ? [latest.title, latest.description].filter(Boolean).join(". ")
    : "";
  const urgent = latest?.tone === "error";
  return (
    <ToastContext value={api}>
      {children}
      <section className="ds-toaster" aria-label={label}>
        <ol className="ds-toaster__list">
          {items.map((t) => (
            <LiveToast
              key={t.id}
              item={t}
              closeLabel={closeLabel}
              onDismiss={dismiss}
            />
          ))}
        </ol>
      </section>
      <div className="ds-sr" aria-live="polite" aria-atomic="true">
        {urgent ? "" : say}
      </div>
      <div className="ds-sr" aria-live="assertive" aria-atomic="true">
        {urgent ? say : ""}
      </div>
    </ToastContext>
  );
}
