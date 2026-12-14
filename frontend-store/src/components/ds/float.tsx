"use client";

import { X } from "lucide-react";
import { Popover as PopP, Tooltip as TipP } from "radix-ui";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { IconButton } from "./button";
import { BottomSheet } from "./dialog";
import { DsPortalScope, useDsDir } from "./root";

/* ================================================================================================ */
/* Tooltip                                                                                           */
/* ================================================================================================ */

export type FloatSide = "top" | "bottom" | "start" | "end";

/** Logical side (start/end) to the physical side Radix positions on. */
function physical(side: FloatSide, dir: "rtl" | "ltr") {
  if (side === "start") return dir === "rtl" ? "right" : "left";
  if (side === "end") return dir === "rtl" ? "left" : "right";
  return side;
}

/** Share one provider per screen so moving between triggers skips the delay. */
export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <TipP.Provider delayDuration={350} skipDelayDuration={250}>
      {children}
    </TipP.Provider>
  );
}

/**
 * Tooltip: a short label or one-sentence hint, shown on hover and on keyboard focus (Escape hides it).
 * Never interactive, never essential: icon buttons already carry their name, and nothing needed to finish
 * a purchase lives only in a tooltip. Touch screens can't hover; set `touch` on non-button triggers (like
 * truncated text) so a tap shows it.
 */
export function Tooltip({ content, children, side = "top", touch }: { content: ReactNode; children: ReactNode; side?: FloatSide; touch?: boolean }) {
  const dir = useDsDir();
  const [open, setOpen] = useState(false);
  return (
    <TipP.Root open={open} onOpenChange={setOpen}>
      <TipP.Trigger
        asChild
        onPointerDown={
          touch
            ? (e) => {
                if (e.pointerType === "touch") setOpen((v) => !v);
              }
            : undefined
        }
      >
        {children}
      </TipP.Trigger>
      <TipP.Portal>
        <DsPortalScope>
          <TipP.Content className="ds-tooltip" side={physical(side, dir)} sideOffset={8} collisionPadding={10} onPointerDownOutside={() => setOpen(false)}>
            {content}
            <TipP.Arrow className="ds-tooltip__arrow" width={14} height={7} />
          </TipP.Content>
        </DsPortalScope>
      </TipP.Portal>
    </TipP.Root>
  );
}

/** Text cut to one line with an ellipsis; the tooltip shows it whole (also on tap). */
export function TruncatedText({ children, maxWidth }: { children: string; maxWidth: number }) {
  return (
    <Tooltip content={children} touch>
      <span className="ds-truncate" style={{ maxWidth }} tabIndex={0}>
        {children}
      </span>
    </Tooltip>
  );
}

/* ================================================================================================ */
/* Popover                                                                                           */
/* ================================================================================================ */

export type PopoverWidth = "sm" | "md" | "lg";

type PopoverBodyProps = {
  title?: ReactNode;
  description?: ReactNode;
  /** A tinted icon tile beside the title. */
  icon?: ReactNode;
  /** An image or illustration at the top of the panel. */
  media?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  /** The body scrolls past ~280px. */
  scroll?: boolean;
};

function PopoverBody({ title, description, icon, media, children, footer, closeLabel, scroll, live }: PopoverBodyProps & { live: boolean }) {
  const close = closeLabel ? (
    <IconButton label={closeLabel} size="sm" className="ds-pop__close" tabIndex={live ? undefined : -1}>
      <X aria-hidden="true" />
    </IconButton>
  ) : null;
  return (
    <>
      {media ? <div className="ds-pop__media">{media}</div> : null}
      {title || close ? (
        <div className="ds-pop__head">
          {icon ? (
            <span className="ds-pop__icon" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          <div className="ds-pop__heading">
            {title ? <p className="ds-pop__title">{title}</p> : null}
            {description ? <p className="ds-pop__desc">{description}</p> : null}
          </div>
          {close ? live ? <PopP.Close asChild>{close}</PopP.Close> : close : null}
        </div>
      ) : null}
      {children ? (
        <div className="ds-pop__body" data-scroll={scroll || undefined} tabIndex={scroll && live ? 0 : undefined}>
          {children}
        </div>
      ) : null}
      {footer ? <div className="ds-pop__foot">{footer}</div> : null}
    </>
  );
}

/**
 * Popover: a small panel tied to its trigger, for context that needs more than a tooltip (explanations,
 * instructions, a choice, a quick action). Non-modal: Escape or a press outside closes it and focus goes
 * back to the trigger. The arrow points at the trigger; the panel flips and shifts to stay on screen.
 */
export function Popover({
  trigger,
  side = "bottom",
  align = "center",
  width = "md",
  label,
  open,
  onOpenChange,
  ...body
}: PopoverBodyProps & { trigger: ReactNode; side?: FloatSide; align?: "start" | "center" | "end"; width?: PopoverWidth; label?: string; open?: boolean; onOpenChange?: (v: boolean) => void }) {
  const dir = useDsDir();
  return (
    <PopP.Root open={open} onOpenChange={onOpenChange}>
      <PopP.Trigger asChild>{trigger}</PopP.Trigger>
      <PopP.Portal>
        <DsPortalScope>
          <PopP.Content
            className="ds-pop"
            data-width={width}
            data-has-icon={body.icon ? "" : undefined}
            side={physical(side, dir)}
            align={align}
            sideOffset={10}
            collisionPadding={12}
            aria-label={label ?? (typeof body.title === "string" ? body.title : undefined)}
          >
            <PopoverBody {...body} live />
            <PopP.Arrow className="ds-pop__arrow" width={18} height={9} />
          </PopP.Content>
        </DsPortalScope>
      </PopP.Portal>
    </PopP.Root>
  );
}

/** Static copy of a popover with its arrow, for the review page. */
export function PopoverSpecimen({ width = "md", arrow = "top", ...body }: PopoverBodyProps & { width?: PopoverWidth; arrow?: "top" | "bottom" | "none" }) {
  return (
    <div className={cn("ds-pop", "ds-pop--static")} data-width={width} data-has-icon={body.icon ? "" : undefined} data-arrow={arrow}>
      <PopoverBody {...body} live={false} />
    </div>
  );
}

/* ---------- Responsive: popover on larger screens, the approved bottom sheet on phones ---------- */

const PHONE = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
export function useIsPhone() {
  return useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

/**
 * Detailed, interactive help (like Player ID instructions) is easier to read in a bottom sheet on a phone
 * than in a small floating panel. Same content either way.
 */
export function ResponsivePopover({
  trigger,
  title,
  closeLabel,
  children,
  footer,
  ...rest
}: PopoverBodyProps & { trigger: ReactNode; title: string; closeLabel: string; side?: FloatSide; align?: "start" | "center" | "end"; width?: PopoverWidth }) {
  const phone = useIsPhone();
  if (phone) {
    return (
      <BottomSheet trigger={trigger} title={title} closeLabel={closeLabel} footer={footer ? () => footer : undefined}>
        <div className="ds-pop-sheet">
          {rest.media ? <div className="ds-pop__media">{rest.media}</div> : null}
          {rest.description ? <p className="ds-pop__desc">{rest.description}</p> : null}
          {children}
        </div>
      </BottomSheet>
    );
  }
  return (
    <Popover trigger={trigger} title={title} closeLabel={closeLabel} footer={footer} {...rest}>
      {children}
    </Popover>
  );
}

/* ---------- Player ID guide: content comes from each game's configuration ---------- */

export type PlayerIdGuideConfig = {
  /** Game name as shown to the customer. */
  game: string;
  /** Where to find the ID in this game, step by step. */
  steps: string[];
  /** A screenshot or illustration for this game (optional). */
  image?: ReactNode;
  /** Format note written for this game (e.g. "numbers only" or "name#tag"); no universal length. */
  format?: string;
};

export function PlayerIdSteps({ config, formatLabel }: { config: PlayerIdGuideConfig; formatLabel: string }) {
  return (
    <div className="ds-pid">
      <ol className="ds-steps">
        {config.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {config.format ? (
        <p className="ds-pid__format">
          <span>{formatLabel}</span> {config.format}
        </p>
      ) : null}
    </div>
  );
}
