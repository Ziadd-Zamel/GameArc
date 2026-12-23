"use client";

import * as React from "react";
import { cn } from "cn";
import { CheckIcon, XIcon } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";

/*
 * GameArc popover: the shadcn/ui Popover restyled to the old kit. A small raised panel (18px corners)
 * tied to its trigger, with an arrow that shares its surface and shadow. Widths sm 260, md 320, lg 380.
 * Anatomy: PopoverHeader (optional PopoverIcon, PopoverHeading with title and description, PopoverX),
 * PopoverBody, PopoverFooter; PopoverOption rows for a choice inside it (sort, server, currency).
 * Non-modal: Escape or a press outside closes it and focus returns to the trigger.
 */
type PopoverWidth = "sm" | "md" | "lg";

function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverAnchor({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

/** drop-shadow (not box-shadow) so the arrow casts the same shadow as the panel. */
const panel =
  "group/pop relative flex w-[min(var(--pop-w),calc(100vw-24px))] flex-col rounded-[18px] bg-raised text-fg-strong outline-none [--pop-pad:18px] [--pop-w:320px] data-[width=sm]:[--pop-pad:16px] data-[width=sm]:[--pop-w:260px] data-[width=lg]:[--pop-w:380px] [filter:drop-shadow(0_0_0.5px_rgb(11_31_61/0.22))_drop-shadow(0_12px_22px_rgb(11_31_61/0.16))] dark:[filter:drop-shadow(0_0_0.5px_rgb(255_255_255/0.18))_drop-shadow(0_12px_22px_rgb(0_0_0/0.5))]";

function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  width = "md",
  arrow = true,
  children,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & { width?: PopoverWidth; arrow?: boolean }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        data-width={width}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          panel,
          "z-(--z-overlay) max-h-[min(var(--radix-popover-content-available-height),520px)] origin-(--radix-popover-content-transform-origin) data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.97] data-open:duration-160 data-closed:animate-out data-closed:fade-out-0",
          className,
        )}
        {...props}
      >
        {children}
        {arrow ? <PopoverPrimitive.Arrow width={16} height={8} className="fill-raised" /> : null}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex items-start gap-3 px-(--pop-pad) pt-(--pop-pad) only:pb-(--pop-pad)", className)}
      {...props}
    />
  );
}

function PopoverIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="popover-icon"
      aria-hidden
      className={cn(
        "grid size-9 flex-none place-items-center rounded-[12px] bg-accent-subtle text-accent-solid [&>svg]:size-[18px]",
        className,
      )}
      {...props}
    />
  );
}

function PopoverHeading({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-heading"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-[3px] in-[[data-slot=popover-header]:has([data-slot=popover-icon])]:min-h-9 in-[[data-slot=popover-header]:has([data-slot=popover-icon])]:justify-center",
        className,
      )}
      {...props}
    />
  );
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="popover-title"
      className={cn("font-sans text-[15px] leading-[1.45] font-bold text-fg-strong", className)}
      {...props}
    />
  );
}

function PopoverDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="popover-description"
      className={cn("text-[14px] leading-[1.6] text-fg-body", className)}
      {...props}
    />
  );
}

/** Small close button for the header. */
function PopoverX({ label, className }: { label: string; className?: string }) {
  return (
    <PopoverPrimitive.Close
      aria-label={label}
      className={cn(
        "-my-[3px] -me-1.5 grid size-7 flex-none cursor-pointer place-items-center rounded-full text-fg-muted outline-none hover:bg-hover hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus-ring [&>svg]:size-4",
        className,
      )}
    >
      <XIcon aria-hidden />
    </PopoverPrimitive.Close>
  );
}

/** Body. `scroll` caps it at 240px and lets it scroll. Holding options, it hugs the panel edge. */
function PopoverBody({ className, scroll, ...props }: React.ComponentProps<"div"> & { scroll?: boolean }) {
  return (
    <div
      data-slot="popover-body"
      tabIndex={scroll ? 0 : undefined}
      className={cn(
        "min-h-0 px-(--pop-pad) pt-3 pb-(--pop-pad) text-[14px] leading-[1.65] text-fg-body first:pt-(--pop-pad) has-[>[role=menu]]:px-2 has-[>[role=menu]]:pb-2",
        scroll &&
          "max-h-60 overflow-y-auto overscroll-contain outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--focus-ring)]",
        className,
      )}
      {...props}
    />
  );
}

function PopoverFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-footer"
      className={cn(
        "-mt-1 flex justify-end gap-2 border-t border-line-subtle px-(--pop-pad) pt-3 pb-(--pop-pad)",
        className,
      )}
      {...props}
    />
  );
}

/** One choice inside a popover (role="menuitemradio" inside a role="menu" list). */
function PopoverOption({
  checked,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & { checked?: boolean }) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      className={cn(
        "flex min-h-[42px] w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3 py-2 text-start text-[15px] text-fg-strong outline-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus-ring aria-checked:bg-accent-subtle aria-checked:font-semibold aria-checked:text-accent-text",
        className,
      )}
      {...props}
    >
      {children}
      {checked ? <CheckIcon aria-hidden className="ms-auto size-[18px] text-accent-solid" /> : null}
    </button>
  );
}

export {
  Popover,
  PopoverAnchor,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverHeading,
  PopoverIcon,
  PopoverOption,
  PopoverTitle,
  PopoverTrigger,
  PopoverX,
};
