"use client";

import { AlertTriangle, Check, ChevronDown, Info, OctagonAlert, ShieldQuestion, Trash2, X } from "lucide-react";
import { Collapsible as ColP, Dialog as DialogP } from "radix-ui";
import { useState, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { IconButton } from "./button";
import { DsPortalScope } from "./root";

/*
 * Overlays share one behaviour (Radix): focus moves into the panel, Tab stays inside, Escape closes,
 * focus returns to the trigger, the page behind is inert. Panels stay inside the viewport: dialogs scroll
 * internally, drawers and sheets are capped to the screen.
 */

/* ================================================================================================ */
/* Dialog system                                                                                     */
/* ================================================================================================ */

export type DialogTone = "info" | "success" | "warning" | "error" | "confirm" | "destructive" | "processing";
export type DialogLayout = "standard" | "start" | "centered" | "structured";
export type DialogSize = "sm" | "md" | "lg" | "xl";

const TONE_ICON: Record<Exclude<DialogTone, "processing">, ElementType> = {
  info: Info,
  success: Check,
  warning: AlertTriangle,
  error: OctagonAlert,
  confirm: ShieldQuestion,
  destructive: Trash2,
};

/** The tone's icon tile: a tinted rounded square (start layout) or a haloed circle (centered layout). */
export function DialogIcon({ tone, icon }: { tone: DialogTone; icon?: ReactNode }) {
  const I = tone === "processing" ? null : TONE_ICON[tone];
  return (
    <span className="ds-dlg__icon" data-tone={tone} aria-hidden="true">
      {icon ?? (I ? <I /> : <span className="ds-spinner" />)}
    </span>
  );
}

type SurfaceProps = {
  title: ReactNode;
  description?: ReactNode;
  tone?: DialogTone;
  icon?: ReactNode;
  layout?: DialogLayout;
  size?: DialogSize;
  /** Illustration or image shown above the heading, edge to edge. */
  media?: ReactNode;
  /** Body content (forms, lists, long text). */
  children?: ReactNode;
  /** Footer actions, in reading order: secondary first, primary last. */
  footer?: ReactNode;
  /** Equal-width actions (centered and media dialogs). */
  stretchActions?: boolean;
  /** Shows the close control. Omit it where the user must choose (confirmations). */
  closeLabel?: string;
  /** Header and footer stay put, the body scrolls. */
  scroll?: boolean;
  /** Below 640px the dialog fills the screen (long forms, wide content). */
  mobileFullScreen?: boolean;
};

type Parts = { Title: ElementType; Description: ElementType; Close: ElementType | null };

/** The dialog panel itself. Rendered by the live Dialog and by DialogSpecimen (static, for the review page). */
function Surface({ parts, title, description, tone, icon, layout = "standard", media, children, footer, stretchActions, closeLabel, scroll, onClose, staticPreview }: SurfaceProps & { parts: Parts; onClose?: () => void; staticPreview?: boolean }) {
  const { Title, Description, Close } = parts;
  const showIcon = (tone || icon) && layout !== "standard" && layout !== "structured";
  const closeBtn = closeLabel ? (
    <IconButton label={closeLabel} size="sm" className="ds-dlg__close" onClick={onClose} tabIndex={staticPreview ? -1 : undefined}>
      <X aria-hidden="true" />
    </IconButton>
  ) : null;
  return (
    <>
      {media ? <div className="ds-dlg__media">{media}</div> : null}
      <div className="ds-dlg__head">
        {showIcon ? <DialogIcon tone={tone ?? "info"} icon={icon} /> : null}
        <div className="ds-dlg__heading">
          <Title className="ds-dlg__title">{title}</Title>
          {description ? <Description className="ds-dlg__desc">{description}</Description> : null}
        </div>
        {closeBtn ? Close ? <Close asChild>{closeBtn}</Close> : closeBtn : null}
      </div>
      {children ? (
        // A scrolling body is focusable so keyboard users can scroll it.
        <div className="ds-dlg__body" tabIndex={staticPreview ? undefined : scroll ? 0 : -1}>
          {children}
        </div>
      ) : null}
      {footer ? (
        <div className="ds-dlg__foot" data-stretch={stretchActions || undefined}>
          {footer}
        </div>
      ) : null}
    </>
  );
}

const dataFor = ({ layout = "standard", size = "md", tone, scroll, mobileFullScreen, media }: SurfaceProps) => ({
  "data-layout": layout,
  "data-size": size,
  "data-tone": tone,
  "data-scroll": scroll || undefined,
  "data-fullscreen": mobileFullScreen || undefined,
  "data-media": media ? "" : undefined,
});

export type DialogProps = SurfaceProps & {
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Footer gets a close function so actions can dismiss the dialog. */
  actions?: (close: () => void) => ReactNode;
  /**
   * Confirmation semantics (role="alertdialog"): outside presses don't dismiss it, the user has to answer.
   * Initial focus goes to the element marked data-autofocus (the safe action), else the first control.
   */
  alert?: boolean;
  /** While true, Escape and outside presses can't close it (processing). */
  busy?: boolean;
};

/**
 * GameArc dialog. One component, four layouts:
 *  - standard: heading and description, actions at the end. Short messages and compact confirmations.
 *  - start: a tinted icon tile beside the heading. Information, warnings, confirmations with context.
 *  - centered: a haloed icon above a centred heading, equal-width actions. Outcomes (success, error).
 *  - structured: a header bar, a body (scrollable if needed) and a footer bar. Forms and longer content.
 * Sizes sm 380, md 480, lg 640, xl 860. Below 480px actions stack full width, primary on top.
 */
export function Dialog({ trigger, open: openProp, onOpenChange, actions, alert, busy, ...surface }: DialogProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (v: boolean) => {
    if (busy && !v) return;
    if (openProp === undefined) setOpenState(v);
    onOpenChange?.(v);
  };
  const close = () => setOpen(false);
  return (
    <DialogP.Root open={open} onOpenChange={setOpen}>
      {trigger ? <DialogP.Trigger asChild>{trigger}</DialogP.Trigger> : null}
      <DialogP.Portal>
        <DialogP.Overlay className="ds-overlay" />
        <DsPortalScope className="ds-dlg-wrap">
          <DialogP.Content
            className="ds-dlg"
            {...dataFor(surface)}
            role={alert ? "alertdialog" : "dialog"}
            aria-busy={busy || undefined}
            onOpenAutoFocus={(e) => {
              const target = (e.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>("[data-autofocus]");
              if (target) {
                e.preventDefault();
                target.focus();
              }
            }}
            onPointerDownOutside={(e) => {
              if (alert || busy) e.preventDefault();
            }}
            onEscapeKeyDown={(e) => {
              if (busy) e.preventDefault();
            }}
          >
            <Surface
              {...surface}
              closeLabel={busy ? undefined : surface.closeLabel}
              footer={actions ? actions(close) : surface.footer}
              parts={{ Title: DialogP.Title, Description: DialogP.Description, Close: DialogP.Close }}
            />
            {surface.description ? null : <DialogP.Description className="ds-sr">{typeof surface.title === "string" ? surface.title : ""}</DialogP.Description>}
          </DialogP.Content>
        </DsPortalScope>
      </DialogP.Portal>
    </DialogP.Root>
  );
}

/** Static copy of a dialog panel inside a dimmed frame (same markup and styles), for the review page. */
export function DialogSpecimen({ frame = true, ...surface }: SurfaceProps & { frame?: boolean }) {
  const panel = (
    <div className={cn("ds-dlg", "ds-dlg--static")} {...dataFor({ ...surface, mobileFullScreen: false })} role="presentation">
      <Surface {...surface} staticPreview parts={{ Title: "p", Description: "p", Close: null }} />
    </div>
  );
  return frame ? <div className="ds-dlg-frame">{panel}</div> : panel;
}

/* ---------- Drawer and bottom sheet ---------- */

type PanelProps = { trigger: ReactNode; title: string; children: ReactNode; footer?: (close: () => void) => ReactNode; closeLabel: string };

function PanelInner({ kind, title, children, footer, closeLabel, close, live }: { kind: "drawer" | "sheet"; title: string; children: ReactNode; footer?: (close: () => void) => ReactNode; closeLabel: string; close: () => void; live: boolean }) {
  const Title = live ? DialogP.Title : "p";
  const CloseBtn = (
    <IconButton label={closeLabel} size="sm" onClick={close} tabIndex={live ? undefined : -1}>
      <X aria-hidden="true" />
    </IconButton>
  );
  return (
    <>
      {kind === "sheet" ? <div className="ds-sheet__handle" aria-hidden="true" /> : null}
      <div className="ds-drawer__head">
        <Title className="ds-drawer__title">{title}</Title>
        {live ? <DialogP.Close asChild>{CloseBtn}</DialogP.Close> : CloseBtn}
      </div>
      {live ? <DialogP.Description className="ds-sr">{title}</DialogP.Description> : null}
      <div className="ds-drawer__body">{children}</div>
      {footer ? <div className="ds-drawer__foot">{footer(close)}</div> : null}
    </>
  );
}

/**
 * Drawer: a side panel from the end edge (the left in Arabic, the right in English), full height, with a
 * scrolling body and a fixed footer. Bottom sheet: the phone version, from the bottom, at most 85% high.
 */
function SidePanel({ kind, trigger, title, children, footer, closeLabel }: PanelProps & { kind: "drawer" | "sheet" }) {
  const [open, setOpen] = useState(false);
  return (
    <DialogP.Root open={open} onOpenChange={setOpen}>
      <DialogP.Trigger asChild>{trigger}</DialogP.Trigger>
      <DialogP.Portal>
        <DialogP.Overlay className="ds-overlay" />
        <DsPortalScope className="ds-drawer-wrap">
          <DialogP.Content className={kind === "drawer" ? "ds-drawer" : "ds-sheet"}>
            <PanelInner kind={kind} title={title} footer={footer} closeLabel={closeLabel} close={() => setOpen(false)} live>
              {children}
            </PanelInner>
          </DialogP.Content>
        </DsPortalScope>
      </DialogP.Portal>
    </DialogP.Root>
  );
}

export function Drawer(props: PanelProps) {
  return <SidePanel kind="drawer" {...props} />;
}

export function BottomSheet(props: PanelProps) {
  return <SidePanel kind="sheet" {...props} />;
}

/** Static drawer or sheet drawn inside a small frame, for the review page. */
export function PanelPreview({ kind, title, children, footer, closeLabel }: { kind: "drawer" | "sheet"; title: string; children: ReactNode; footer?: ReactNode; closeLabel: string }) {
  return (
    <div className="ds-ovframe" role="presentation">
      <div className={kind === "drawer" ? "ds-drawer" : "ds-sheet"}>
        <PanelInner kind={kind} title={title} footer={footer ? () => footer : undefined} closeLabel={closeLabel} close={() => undefined} live={false}>
          {children}
        </PanelInner>
      </div>
    </div>
  );
}


/* ---------- Collapsible (approved) ---------- */

/** Collapsible section: "Show more / Show less" for secondary content. */
export function Collapsible({ showLabel, hideLabel, children, preview }: { showLabel: string; hideLabel: string; children: ReactNode; preview?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <ColP.Root open={open} onOpenChange={setOpen} className={cn("flex flex-col items-start gap-2")}>
      {preview}
      <ColP.Content className="ds-collapsible__content">{children}</ColP.Content>
      <ColP.Trigger className="ds-collapsible__trigger">
        {open ? hideLabel : showLabel}
        <ChevronDown aria-hidden="true" />
      </ColP.Trigger>
    </ColP.Root>
  );
}

