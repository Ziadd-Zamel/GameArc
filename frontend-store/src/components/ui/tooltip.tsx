"use client";

import * as React from "react";
import { cn } from "cn";
import { Tooltip as TooltipPrimitive } from "radix-ui";

/*
 * GameArc tooltip: the shadcn/ui Tooltip restyled to the old kit. A navy bubble (light in dark mode) with
 * white 14px text, 10px corners and a matching arrow. Shown on hover and keyboard focus; Escape hides it.
 * Never interactive, never essential: nothing needed to finish a purchase lives only in a tooltip.
 * Share one TooltipProvider per screen so moving between triggers skips the delay.
 */
function TooltipProvider({
  delayDuration = 300,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />;
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

/** The bubble. */
const bubble =
  "z-(--z-tooltip) w-fit max-w-[min(260px,calc(100vw-20px))] rounded-[10px] bg-tooltip px-[11px] pt-[7px] pb-2 text-[14px] leading-[1.55] font-medium text-pretty [overflow-wrap:anywhere] text-on-tooltip shadow-[0_6px_16px_-6px_rgb(7_16_32/0.45)]";

function TooltipContent({
  className,
  sideOffset = 6,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={10}
        className={cn(
          bubble,
          "origin-(--radix-tooltip-content-transform-origin) data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[state=instant-open]:animate-in data-[state=instant-open]:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow width={12} height={6} className="fill-tooltip" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/*
 * TruncatedText: one line cut with "…" when too long; the full text shows in a tooltip on hover and
 * keyboard focus (only when it is actually cut), and on tap on touch screens.
 */
function TruncatedText({ children, className }: { children: string; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [cut, setCut] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setCut(el.scrollWidth > el.clientWidth + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);
  const text = (
    <span
      ref={ref}
      tabIndex={cut ? 0 : undefined}
      onClick={cut ? () => setOpen((o) => !o) : undefined}
      className={cn(
        "inline-block max-w-full truncate align-bottom outline-none focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus-ring",
        className,
      )}
    >
      {children}
    </span>
  );
  if (!cut) return text;
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>{text}</TooltipTrigger>
      <TooltipContent className="max-w-[min(320px,calc(100vw-24px))] [overflow-wrap:anywhere]">
        {children}
      </TooltipContent>
    </Tooltip>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, TruncatedText };
